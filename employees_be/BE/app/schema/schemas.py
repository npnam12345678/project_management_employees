import re
from datetime import datetime, date
from uuid import UUID

from pydantic import BaseModel, ConfigDict, field_validator
from pydantic_core import PydanticCustomError


class DepartmentBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = ""
    code: str = ""
    description: str | None = None

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value: str) -> str:
        if value is None or (isinstance(value, str) and not value.strip()):
            raise PydanticCustomError("value_error", "This field is required.")
        return value.strip()

    @field_validator("code", mode="before")
    @classmethod
    def validate_code(cls, value: str) -> str:
        if value is None or (isinstance(value, str) and not value.strip()):
            raise PydanticCustomError("value_error", "This field is required.")
        return value.strip()

    @field_validator("description", mode="before")
    @classmethod
    def validate_description(cls, value: str | None) -> str | None:
        if value is not None and isinstance(value, str):
            trimmed = value.strip()
            return trimmed if trimmed else None
        return value


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str | None = None
    code: str | None = None
    description: str | None = None

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is not None:
            if not isinstance(value, str) or not value.strip():
                raise PydanticCustomError("value_error", "This field is required.")
            return value.strip()
        return value

    @field_validator("code", mode="before")
    @classmethod
    def validate_code(cls, value: str | None) -> str | None:
        if value is not None:
            if not isinstance(value, str) or not value.strip():
                raise PydanticCustomError("value_error", "This field is required.")
            return value.strip()
        return value

    @field_validator("description", mode="before")
    @classmethod
    def validate_description(cls, value: str | None) -> str | None:
        if value is not None and isinstance(value, str):
            trimmed = value.strip()
            return trimmed if trimmed else None
        return value


class DepartmentRead(DepartmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


class RoleBase(BaseModel):
    role_name: str

class RoleCreate(RoleBase):
    pass

class RoleRead(RoleBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime | None
    updated_at: datetime | None


class PositionBase(BaseModel):
    position_code: str
    position_name: str
    level: str
    description: str | None = None

class PositionCreate(PositionBase):
    pass

class PositionUpdate(BaseModel):
    position_code: str | None = None
    position_name: str | None = None
    level: str | None = None
    description: str | None = None

class PositionRead(PositionBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime | None
    updated_at: datetime | None


class UserBase(BaseModel):
    email: str
    first_name: str
    last_name: str
    phone: str | None = None
    department_id: UUID | None = None
    uuid_role: UUID | None = None
    role_name: str | None = None


class AccountCreate(UserBase):
    password: str


class AccountUpdate(BaseModel):
    email: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    password: str | None = None
    phone: str | None = None


class AccountRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


class EmployeeBase(BaseModel):
    email: str | None = None
    full_name: str
    day_of_birth: date
    sex: str | None = None
    departments_id: UUID
    position: UUID | str
    phone: str | None = None
    address: str | None = None
    citizen_identification_number: str

    @field_validator("full_name", mode="before")
    @classmethod
    def validate_full_name(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Required")
        if isinstance(value, str) and len(value) > 255:
            raise ValueError("Maximum 255 characters")
        return value

    @field_validator("day_of_birth", mode="before")
    @classmethod
    def validate_day_of_birth(cls, value):
        if value is None or value == "":
            raise ValueError("Required")
        return value

    @field_validator("sex", mode="before")
    @classmethod
    def validate_sex(cls, value):
        if value is not None and isinstance(value, str):
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
        return value

    @field_validator("departments_id", mode="before")
    @classmethod
    def validate_department(cls, value):
        if value is None or value == "":
            raise ValueError("Required")
        return value

    @field_validator("position", mode="before")
    @classmethod
    def validate_position(cls, value):
        if value is None or value == "":
            raise ValueError("Required")
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def validate_phone(cls, value):
        if value is not None and isinstance(value, str) and value.strip() != "":
            if len(value) > 16:
                raise ValueError("Maximum 16 characters")
        return value

    @field_validator("address", mode="before")
    @classmethod
    def validate_address(cls, value):
        if value is not None and isinstance(value, str) and value.strip() != "":
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
        return value

    @field_validator("citizen_identification_number", mode="before")
    @classmethod
    def validate_citizen_id(cls, value):
        if value is None or (isinstance(value, str) and not value.strip()):
            raise ValueError("Required")
        if isinstance(value, str) and len(value) > 30:
            raise ValueError("Maximum 30 characters")
        return value

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, value):
        if value is not None and isinstance(value, str) and value.strip() != "":
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
            if not re.fullmatch(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", value):
                raise ValueError("Email is invalid format")
        return value


class EmployeeCreate(EmployeeBase):
    position: UUID


class EmployeeUpdate(BaseModel):
    email: str | None = None
    full_name: str | None = None
    day_of_birth: date | None = None
    sex: str | None = None
    departments_id: UUID | None = None
    position: UUID | None = None
    phone: str | None = None
    address: str | None = None
    citizen_identification_number: str | None = None

    @field_validator("full_name", mode="before")
    @classmethod
    def validate_full_name(cls, value):
        if value is not None:
            if not isinstance(value, str) or not value.strip():
                raise ValueError("Required")
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
        return value

    @field_validator("day_of_birth", mode="before")
    @classmethod
    def validate_day_of_birth(cls, value):
        if value is not None and value == "":
            raise ValueError("Required")
        return value

    @field_validator("sex", mode="before")
    @classmethod
    def validate_sex(cls, value):
        if value is not None and isinstance(value, str):
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
        return value

    @field_validator("departments_id", mode="before")
    @classmethod
    def validate_department(cls, value):
        if value is not None and value == "":
            raise ValueError("Required")
        return value

    @field_validator("position", mode="before")
    @classmethod
    def validate_position(cls, value):
        if value is not None and value == "":
            raise ValueError("Required")
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def validate_phone(cls, value):
        if value is not None and isinstance(value, str) and value.strip() != "":
            if len(value) > 16:
                raise ValueError("Maximum 16 characters")
        return value

    @field_validator("address", mode="before")
    @classmethod
    def validate_address(cls, value):
        if value is not None and isinstance(value, str) and value.strip() != "":
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
        return value

    @field_validator("citizen_identification_number", mode="before")
    @classmethod
    def validate_citizen_id(cls, value):
        if value is not None:
            if not isinstance(value, str) or not value.strip():
                raise ValueError("Required")
            if len(value) > 30:
                raise ValueError("Maximum 30 characters")
        return value

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, value):
        if value is not None and isinstance(value, str) and value.strip() != "":
            if len(value) > 255:
                raise ValueError("Maximum 255 characters")
            if not re.fullmatch(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", value):
                raise ValueError("Email is invalid format")
        return value


class EmployeeRead(EmployeeBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID


class LoginRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    email: str = ""
    password: str = ""

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, value: str) -> str:
        if value is None or (isinstance(value, str) and not value.strip()):
            raise PydanticCustomError("value_error", "Required")
        if not re.fullmatch(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", value):
            raise PydanticCustomError("value_error", "Email incorrect format")
        return value

    @field_validator("password", mode="before")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if value is None or (isinstance(value, str) and not value.strip()):
            raise PydanticCustomError("value_error", "Required")
        return value


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: AccountRead


class TokenData(BaseModel):
    email: str | None = None
    account_id: UUID | None = None

