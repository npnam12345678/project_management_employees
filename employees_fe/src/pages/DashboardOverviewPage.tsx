import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Building2, Briefcase, UserCog } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { departmentService } from '../services/departmentService';
import { positionService } from '../services/positionService';
import { accountService } from '../services/accountService';

export const DashboardOverviewPage: React.FC = () => {
  const [employeeCount, setEmployeeCount] = useState<number>(0);
  const [departmentCount, setDepartmentCount] = useState<number>(0);
  const [positionCount, setPositionCount] = useState<number>(0);
  const [accountCount, setAccountCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, deptRes, posRes, accRes] = await Promise.allSettled([
          employeeService.getEmployees(),
          departmentService.getDepartments(),
          positionService.getPositions(),
          accountService.getAccounts(),
        ]);

        if (empRes.status === 'fulfilled') setEmployeeCount(empRes.value.length);
        if (deptRes.status === 'fulfilled') setDepartmentCount(deptRes.value.length);
        if (posRes.status === 'fulfilled') setPositionCount(posRes.value.length);
        if (accRes.status === 'fulfilled') setAccountCount(accRes.value.length);
      } catch (error) {
        console.error('Error fetching dashboard stats', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      {/* KPI Stats Grid */}
      <div className="stat-grid">
        {/* Stat 1: Total Employees */}
        <div className="card stat-card card-hover" onClick={() => navigate('/employees')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <div className="stat-label">Total Employees</div>
            <div className="stat-value">{isLoading ? '...' : employeeCount}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-primary">
            <Users size={24} />
          </div>
        </div>

        {/* Stat 2: Total Departments */}
        <div className="card stat-card card-hover" onClick={() => navigate('/departments')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <div className="stat-label">Total Departments</div>
            <div className="stat-value">{isLoading ? '...' : departmentCount}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-success">
            <Building2 size={24} />
          </div>
        </div>

        {/* Stat 3: Total Positions */}
        <div className="card stat-card card-hover" onClick={() => navigate('/positions')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <div className="stat-label">Positions & Roles</div>
            <div className="stat-value">{isLoading ? '...' : positionCount}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-warning">
            <Briefcase size={24} />
          </div>
        </div>

        {/* Stat 4: System Accounts */}
        <div className="card stat-card card-hover" onClick={() => navigate('/accounts')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <div className="stat-label">Admin Accounts</div>
            <div className="stat-value">{isLoading ? '...' : accountCount}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-info">
            <UserCog size={24} />
          </div>
        </div>
      </div>
    </div>
  );
};
