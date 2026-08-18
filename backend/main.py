from datetime import date

from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, get_db
import models
from schemas import LoginRequest, ExpenseCreate, RejectExpense
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from schemas import LoginRequest, ExpenseCreate
from auth import (
    verify_password,
    create_access_token,
    get_current_user
)


app = FastAPI(title="Expense Approval Module")
app.mount("/static", StaticFiles(directory="../frontend"), name="static")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://127.0.0.1:3000",
    "http://localhost:3000"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return FileResponse("../frontend/index.html")




@app.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(
        models.User.email == data.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token({
        "user_id": user.id,
        "role": user.role
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role
    }


@app.get("/me")
def get_me(
    current_user: models.User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


@app.post("/expenses")
def create_expense(
    data: ExpenseCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "EMPLOYEE":
        raise HTTPException(
            status_code=403,
            detail="Only employees can submit expenses"
        )

    if data.expense_date > date.today():
        raise HTTPException(
            status_code=400,
            detail="Expense date cannot be in the future"
        )

    monthly_total = (
        db.query(func.coalesce(func.sum(models.Expense.amount), 0))
        .filter(
            models.Expense.employee_id == current_user.id,
            func.year(models.Expense.expense_date) == data.expense_date.year,
            func.month(models.Expense.expense_date) == data.expense_date.month
        )
        .scalar()
    )

    
    if monthly_total + data.amount > 50000:
        raise HTTPException(
            status_code=400,
            detail="Monthly expense limit of ₹50,000 exceeded"
        )

    
    if data.amount <= 10000:
        status = "APPROVED"
    else:
        status = "PENDING"

    expense = models.Expense(
        employee_id=current_user.id,
        amount=data.amount,
        category=data.category,
        expense_date=data.expense_date,
        description=data.description,
        status=status
    )

    db.add(expense)
    db.commit()
    db.refresh(expense)

    return {
        "message": "Expense submitted successfully",
        "expense_id": expense.id,
        "amount": expense.amount,
        "monthly_total": monthly_total + data.amount,
        "status": expense.status
    }



@app.get("/expenses")
def get_my_expenses(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    expenses = db.query(models.Expense).filter(
        models.Expense.employee_id == current_user.id
    ).all()

    return expenses




@app.get("/manager/expenses")
def get_team_expenses(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    
    if current_user.role != "MANAGER":
        raise HTTPException(
            status_code=403,
            detail="Only managers can access team expenses"
        )

    expenses = (
        db.query(models.Expense)
        .join(
            models.User,
            models.Expense.employee_id == models.User.id
        )
        .filter(
            models.User.manager_id == current_user.id
        )
        .all()
    )

    return expenses



@app.post("/manager/expenses/{expense_id}/approve")
def approve_expense(
    expense_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "MANAGER":
        raise HTTPException(
            status_code=403,
            detail="Only managers can approve expenses"
        )

    expense = db.query(models.Expense).filter(
        models.Expense.id == expense_id
    ).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    employee = db.query(models.User).filter(
        models.User.id == expense.employee_id
    ).first()

    if not employee or employee.manager_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only process your team's expenses"
        )

    if expense.status != "PENDING":
        raise HTTPException(
            status_code=400,
            detail="Only pending expenses can be processed"
        )

    expense.status = "APPROVED"

    db.commit()
    db.refresh(expense)

    return {
        "message": "Expense approved successfully",
        "expense_id": expense.id,
        "status": expense.status
    }




@app.post("/manager/expenses/{expense_id}/reject")
def reject_expense(
    expense_id: int,
    data: RejectExpense,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "MANAGER":
        raise HTTPException(
            status_code=403,
            detail="Only managers can reject expenses"
        )

    if not data.reason.strip():
        raise HTTPException(
            status_code=400,
            detail="Rejection reason is required"
        )

    expense = db.query(models.Expense).filter(
        models.Expense.id == expense_id
    ).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    employee = db.query(models.User).filter(
        models.User.id == expense.employee_id
    ).first()

    if not employee or employee.manager_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only process your team's expenses"
        )

    if expense.status != "PENDING":
        raise HTTPException(
            status_code=400,
            detail="Only pending expenses can be processed"
        )

    expense.status = "REJECTED"
    expense.rejection_reason = data.reason

    db.commit()
    db.refresh(expense)

    return {
        "message": "Expense rejected successfully",
        "expense_id": expense.id,
        "status": expense.status,
        "rejection_reason": expense.rejection_reason
    }