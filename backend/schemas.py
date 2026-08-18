from datetime import date
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    manager_id: int | None = None


class ExpenseCreate(BaseModel):
    amount: float = Field(gt=0)
    category: str
    expense_date: date
    description: str

class RejectExpense(BaseModel):
   reason: str