import json
import urllib.request
import urllib.error
import sys

BASE_URL = "http://127.0.0.1:8000"

results = {
    "smooth": [],
    "failed": []
}

def make_request(method, path, data=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    req_data = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            status = response.status
            body = response.read().decode("utf-8")
            resp_data = json.loads(body) if body else None
            return status, resp_data, None
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            resp_data = json.loads(body)
        except:
            resp_data = body
        return e.code, resp_data, str(e)
    except Exception as e:
        return 0, None, str(e)

def test_api(name, method, path, data=None):
    print(f"Testing {name} ({method} {path})...")
    status, response, error = make_request(method, path, data)
    
    success = False
    # Define success criteria
    if method == "GET" and status == 200:
        success = True
    elif method == "POST" and status in (200, 201):
        success = True
    elif method == "PUT" and status == 200:
        success = True
    elif method == "DELETE" and status == 204:
        success = True
        
    res_entry = {
        "name": name,
        "method": method,
        "path": path,
        "status": status,
        "response": response,
        "error": error
    }
    
    if success:
        results["smooth"].append(res_entry)
        print(f"  -> SUCCESS (Status {status})")
    else:
        results["failed"].append(res_entry)
        print(f"  -> FAILED (Status {status}, Error: {error})")
        
    return success, response

# Ensure Uvicorn server is up by testing health first
print("Checking server connectivity...")
try:
    with urllib.request.urlopen(BASE_URL + "/health", timeout=3) as resp:
        if resp.status == 200:
            print("Server is up!")
except Exception as e:
    print(f"Error connecting to server at {BASE_URL}. Make sure your uvicorn server is running on port 8000.")
    print(str(e))
    # Don't exit completely so the results file can show the error
    with open("api_test_results.txt", "w", encoding="utf-8") as f:
        f.write("=== API TEST SUITE RESULTS ===\n\n")
        f.write(f"Error: Could not connect to Uvicorn server at {BASE_URL}. Ensure it is running on port 8000.\n")
        f.write(f"Exception: {str(e)}\n")
    sys.exit(1)

with open("api_test_results.txt", "w", encoding="utf-8") as f:
    f.write("=== API TEST SUITE RESULTS ===\n\n")
    
    # 1. Health check
    test_api("Health Check", "GET", "/health")
    
    # Generate unique codes/emails so we don't hit 409 unique key constraints on multiple runs
    import time
    ts = int(time.time())
    
    # 1.5 Validation Tests for Department (Empty & Whitespace)
    status_v1, resp_v1, _ = make_request("POST", "/departments", {"name": "   ", "code": "VALID"})
    if status_v1 == 422 and resp_v1 and any(e.get("msg") == "This field is required." for e in resp_v1.get("detail", [])):
        results["smooth"].append({"name": "Create Dept Empty Name Validation", "method": "POST", "path": "/departments", "status": 422, "response": resp_v1, "error": None})
    else:
        results["failed"].append({"name": "Create Dept Empty Name Validation", "method": "POST", "path": "/departments", "status": status_v1, "response": resp_v1, "error": "Expected 422 with 'This field is required.'"})

    status_v2, resp_v2, _ = make_request("POST", "/departments", {"name": "VALID", "code": "   "})
    if status_v2 == 422 and resp_v2 and any(e.get("msg") == "This field is required." for e in resp_v2.get("detail", [])):
        results["smooth"].append({"name": "Create Dept Empty Code Validation", "method": "POST", "path": "/departments", "status": 422, "response": resp_v1, "error": None})
    else:
        results["failed"].append({"name": "Create Dept Empty Code Validation", "method": "POST", "path": "/departments", "status": status_v2, "response": resp_v2, "error": "Expected 422 with 'This field is required.'"})

    # 2. POST /departments (Add record 1 - keep in DB with whitespace trimming test)
    dept_payload = {"name": f"  Engineering Department {ts}  ", "code": f"  ENG-{ts}  ", "description": "  Software development team  "}
    ok, resp = test_api("Create Department (Permanent)", "POST", "/departments", dept_payload)
    dept_id = resp.get("id") if ok and resp else None

    # Test duplicate department name (case-insensitive: "engineering department {ts}")
    dup_payload = {"name": f"ENGINEERING DEPARTMENT {ts}", "code": f"ENG-DUP-{ts}", "description": "Duplicate test"}
    status_dup, resp_dup, _ = make_request("POST", "/departments", dup_payload)
    if status_dup == 400 and resp_dup and any(e.get("msg") == "This Department already exit" for e in resp_dup.get("detail", []) if isinstance(e, dict)):
        results["smooth"].append({"name": "Create Duplicate Dept Name Case-Insensitive Validation", "method": "POST", "path": "/departments", "status": 400, "response": resp_dup, "error": None})
    else:
        results["failed"].append({"name": "Create Duplicate Dept Name Case-Insensitive Validation", "method": "POST", "path": "/departments", "status": status_dup, "response": resp_dup, "error": "Expected 400 with 'This Department already exit'"})

    # Test duplicate department code (case-insensitive: "eng-{ts}")
    dup_code_payload = {"name": f"Unique Dept Name {ts}", "code": f"eng-{ts}", "description": "Duplicate code test"}
    status_dup_c, resp_dup_c, _ = make_request("POST", "/departments", dup_code_payload)
    if status_dup_c == 400 and resp_dup_c and any(e.get("msg") == "This Code already exit" and e.get("loc") == ["body", "code"] for e in resp_dup_c.get("detail", []) if isinstance(e, dict)):
        results["smooth"].append({"name": "Create Duplicate Dept Code Case-Insensitive Validation", "method": "POST", "path": "/departments", "status": 400, "response": resp_dup_c, "error": None})
    else:
        results["failed"].append({"name": "Create Duplicate Dept Code Case-Insensitive Validation", "method": "POST", "path": "/departments", "status": status_dup_c, "response": resp_dup_c, "error": "Expected 400 with 'This Code already exit' at loc ['body', 'code']"})

    # 3. POST /departments (Add record 2 - for testing DELETE)
    dept_payload2 = {"name": f"Temporary Department {ts}", "code": f"TEMP-{ts}", "description": "Temp team"}
    ok2, resp2 = test_api("Create Department (Temporary)", "POST", "/departments", dept_payload2)
    temp_dept_id = resp2.get("id") if ok2 and resp2 else None
    
    # 4. GET /departments
    test_api("List Departments", "GET", "/departments")
    
    if dept_id:
        # 5. GET /departments/{id}
        test_api("Get Department by ID", "GET", f"/departments/{dept_id}")
        
        # 6. PUT /departments/{id} (Self-update: keeping own code while updating name/description)
        update_dept_payload = {"name": f"Engineering Department {ts} (Updated)", "code": f"ENG-{ts}", "description": "Core software team"}
        test_api("Update Department", "PUT", f"/departments/{dept_id}", update_dept_payload)

        # 6.1 Test PUT Edit Department with duplicate Name of ANOTHER department
        if temp_dept_id:
            dup_edit_name_payload = {"name": f"engineering department {ts} (updated)"}
            status_e1, resp_e1, _ = make_request("PUT", f"/departments/{temp_dept_id}", dup_edit_name_payload)
            if status_e1 == 400 and resp_e1 and any(e.get("msg") == "This Department already exit" and e.get("loc") == ["body", "name"] for e in resp_e1.get("detail", []) if isinstance(e, dict)):
                results["smooth"].append({"name": "Edit Dept Duplicate Name Validation", "method": "PUT", "path": f"/departments/{temp_dept_id}", "status": 400, "response": resp_e1, "error": None})
            else:
                results["failed"].append({"name": "Edit Dept Duplicate Name Validation", "method": "PUT", "path": f"/departments/{temp_dept_id}", "status": status_e1, "response": resp_e1, "error": "Expected 400 with 'This Department already exit' at loc ['body', 'name']"})

            # 6.2 Test PUT Edit Department with duplicate Code of ANOTHER department
            dup_edit_code_payload = {"code": f"eng-{ts}"}
            status_e2, resp_e2, _ = make_request("PUT", f"/departments/{temp_dept_id}", dup_edit_code_payload)
            if status_e2 == 400 and resp_e2 and any(e.get("msg") == "This Code already exit" and e.get("loc") == ["body", "code"] for e in resp_e2.get("detail", []) if isinstance(e, dict)):
                results["smooth"].append({"name": "Edit Dept Duplicate Code Validation", "method": "PUT", "path": f"/departments/{temp_dept_id}", "status": 400, "response": resp_e2, "error": None})
            else:
                results["failed"].append({"name": "Edit Dept Duplicate Code Validation", "method": "PUT", "path": f"/departments/{temp_dept_id}", "status": status_e2, "response": resp_e2, "error": "Expected 400 with 'This Code already exit' at loc ['body', 'code']"})
        
    # 7. POST /accounts (Add record 1 - keep in DB)
    acc_payload = {
        "email": f"nam.dev.{ts}@example.com",
        "first_name": "Nam",
        "last_name": "Dev",
        "password": "strongpassword123",
        "phone": "0987654321"
    }
    ok_acc, resp_acc = test_api("Create Account (Permanent)", "POST", "/accounts", acc_payload)
    acc_id = resp_acc.get("id") if ok_acc and resp_acc else None
    
    # 8. POST /accounts (Add record 2 - for testing DELETE)
    acc_payload2 = {
        "email": f"temp.user.{ts}@example.com",
        "first_name": "Temp",
        "last_name": "User",
        "password": "temppassword",
        "phone": "0123456789"
    }
    ok_acc2, resp_acc2 = test_api("Create Account (Temporary)", "POST", "/accounts", acc_payload2)
    temp_acc_id = resp_acc2.get("id") if ok_acc2 and resp_acc2 else None
    
    # 9. POST /api/auth/login
    login_payload = {
        "email": f"nam.dev.{ts}@example.com",
        "password": "strongpassword123"
    }
    test_api("Login with Account", "POST", "/api/auth/login", login_payload)
    
    # 10. GET /accounts
    test_api("List Accounts", "GET", "/accounts")
    
    if acc_id:
        # 11. GET /accounts/{id}
        test_api("Get Account by ID", "GET", f"/accounts/{acc_id}")
        
        # 12. PUT /accounts/{id}
        update_acc_payload = {
            "email": f"nam.dev.updated.{ts}@example.com",
            "first_name": "Nam",
            "last_name": "Developer",
            "phone": "0987654321"
        }
        test_api("Update Account", "PUT", f"/accounts/{acc_id}", update_acc_payload)
        
    # Testing Position APIs first (since employees require valid position UUID)
    pos_payload = {
        "position_code": f"POS-ENG-{ts}",
        "position_name": f"Software Engineer {ts}",
        "level": "Middle",
        "description": "Mid-level backend developer"
    }
    ok_pos, resp_pos = test_api("Create Position (Permanent)", "POST", "/positions", pos_payload)
    pos_id = resp_pos.get("id") if ok_pos and resp_pos else None

    pos_payload2 = {
        "position_code": f"POS-TEMP-{ts}",
        "position_name": f"Temp Position {ts}",
        "level": "Junior",
        "description": "Temporary training position"
    }
    ok_pos2, resp_pos2 = test_api("Create Position (Temporary)", "POST", "/positions", pos_payload2)
    temp_pos_id = resp_pos2.get("id") if ok_pos2 and resp_pos2 else None

    test_api("List Positions", "GET", "/positions")

    if pos_id:
        test_api("Get Position by ID", "GET", f"/positions/{pos_id}")
        
        update_pos_payload = {
            "position_name": f"Software Engineer {ts} (Updated)",
            "level": "Senior",
            "description": "Senior backend developer"
        }
        test_api("Update Position", "PUT", f"/positions/{pos_id}", update_pos_payload)

    if dept_id and pos_id:
        # 13. POST /employees (Add record 1 - keep in DB)
        # Note: day_of_birth must be unique on each run, so we adjust it dynamically using unique date
        # Unique date based on timestamp (e.g. 1995 + ts % 20)
        dob_year = 1970 + (ts % 30)
        dob_month = 1 + (ts % 12)
        dob_day = 1 + (ts % 28)
        dob_str = f"{dob_year:04d}-{dob_month:02d}-{dob_day:02d}"
        
        emp_payload = {
            "email": f"john.doe.{ts}@example.com",
            "full_name": "John Doe",
            "day_of_birth": dob_str,
            "sex": "Male",
            "departments_id": dept_id,
            "position": pos_id,
            "phone": "0912345678",
            "address": "123 Main St",
            "citizen_identification_number": f"ID-{ts}"
        }
        ok_emp, resp_emp = test_api("Create Employee (Permanent)", "POST", "/employees", emp_payload)
        emp_id = resp_emp.get("id") if ok_emp and resp_emp else None
        
        # 14. POST /employees (Add record 2 - for testing DELETE)
        dob_str2 = f"{dob_year-1:04d}-{dob_month:02d}-{dob_day:02d}"
        emp_payload2 = {
            "email": f"temp.emp.{ts}@example.com",
            "full_name": "Temp Employee",
            "day_of_birth": dob_str2,
            "sex": "Female",
            "departments_id": dept_id,
            "position": pos_id,
            "phone": "0911111111",
            "address": "456 Temp Rd",
            "citizen_identification_number": f"ID-TEMP-{ts}"
        }
        ok_emp2, resp_emp2 = test_api("Create Employee (Temporary)", "POST", "/employees", emp_payload2)
        temp_emp_id = resp_emp2.get("id") if ok_emp2 and resp_emp2 else None
        
        # 15. GET /employees
        test_api("List Employees", "GET", "/employees")
        
        if emp_id:
            # 16. GET /employees/{id}
            test_api("Get Employee by ID", "GET", f"/employees/{emp_id}")
            
            # 17. GET /departments/{id}/employees
            test_api("Get Employees in Department", "GET", f"/departments/{dept_id}/employees")
            
            # 18. PUT /employees/{id}
            update_emp_payload = {
                "full_name": "John Doe Updated",
                "departments_id": dept_id,
                "position": pos_id,
                "citizen_identification_number": f"ID-{ts}"
            }
            test_api("Update Employee", "PUT", f"/employees/{emp_id}", update_emp_payload)
            
            # Test deleting department containing employees (should fail with 400)
            status_del, resp_del, _ = make_request("DELETE", f"/departments/{dept_id}")
            expected_msg = "This department cannot be deleted because it contains employees; please check the employee list and try again."
            if status_del == 400 and resp_del and resp_del.get("detail") == expected_msg:
                results["smooth"].append({
                    "name": "Delete Department with Employees (Blocked)",
                    "method": "DELETE",
                    "path": f"/departments/{dept_id}",
                    "status": status_del,
                    "response": resp_del,
                    "error": None
                })
                print("  -> SUCCESS (Delete blocked as expected with message)")
            else:
                results["failed"].append({
                    "name": "Delete Department with Employees (Blocked)",
                    "method": "DELETE",
                    "path": f"/departments/{dept_id}",
                    "status": status_del,
                    "response": resp_del,
                    "error": f"Expected 400 with detail '{expected_msg}', got status {status_del}"
                })
                print("  -> FAILED (Delete with employees failed expectation)")
            
        # 19. DELETE /employees/{temp_emp_id}
        if temp_emp_id:
            test_api("Delete Employee", "DELETE", f"/employees/{temp_emp_id}")
            
    # Clean up temporary position
    if temp_pos_id:
        test_api("Delete Position", "DELETE", f"/positions/{temp_pos_id}")
        
    # 20. DELETE /accounts/{temp_acc_id}
    if temp_acc_id:
        test_api("Delete Account", "DELETE", f"/accounts/{temp_acc_id}")
        
    # 21. DELETE /departments/{temp_dept_id}
    if temp_dept_id:
        test_api("Delete Department", "DELETE", f"/departments/{temp_dept_id}")
        
    # Write summary
    f.write(f"=== SUMMARY ===\n")
    f.write(f"Total APIs Tested: {len(results['smooth']) + len(results['failed'])}\n")
    f.write(f"Smoothly Working APIs: {len(results['smooth'])}\n")
    f.write(f"Failed/Incorrect APIs: {len(results['failed'])}\n\n")
    
    f.write("=== SMOOTH APIS ===\n")
    for r in results["smooth"]:
        f.write(f"- {r['name']}: {r['method']} {r['path']} -> Status {r['status']}\n")
        
    f.write("\n=== FAILED APIS ===\n")
    for r in results["failed"]:
        f.write(f"- {r['name']}: {r['method']} {r['path']} -> Status {r['status']}\n")
        if r['error']:
            f.write(f"  Error: {r['error']}\n")
        if r['response']:
            f.write(f"  Response: {r['response']}\n")

print("All tests completed. Output written to api_test_results.txt")
