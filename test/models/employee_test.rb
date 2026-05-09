require "test_helper"

class EmployeeTest < ActiveSupport::TestCase
  # === Validations (TDD: RED -> GREEN) ===

  test "should be valid with all required attributes" do
    employee = build(:employee)
    assert employee.valid?
  end

  test "should not be valid without full_name" do
    employee = build(:employee, full_name: nil)
    assert_not employee.valid?
    assert_includes employee.errors[:full_name], "can't be blank"
  end

  test "should not be valid without job_title" do
    employee = build(:employee, job_title: nil)
    assert_not employee.valid?
  end

  test "should not be valid without department" do
    employee = build(:employee, department: nil)
    assert_not employee.valid?
  end

  test "should not be valid without country" do
    employee = build(:employee, country: nil)
    assert_not employee.valid?
  end

  test "should not be valid without salary" do
    employee = build(:employee, salary: nil)
    assert_not employee.valid?
  end

  test "should not be valid with negative salary" do
    employee = build(:employee, salary: -1000)
    assert_not employee.valid?
    assert_includes employee.errors[:salary], "must be greater than 0"
  end

  test "should not be valid with zero salary" do
    employee = build(:employee, salary: 0)
    assert_not employee.valid?
  end

  test "should not be valid without email" do
    employee = build(:employee, email: nil)
    assert_not employee.valid?
  end

  test "should not be valid with duplicate email" do
    create(:employee, email: "test@example.com")
    employee = build(:employee, email: "test@example.com")
    assert_not employee.valid?
    assert_includes employee.errors[:email], "has already been taken"
  end

  test "should not be valid with invalid email format" do
    employee = build(:employee, email: "invalid-email")
    assert_not employee.valid?
  end

  test "should not be valid without date_of_joining" do
    employee = build(:employee, date_of_joining: nil)
    assert_not employee.valid?
  end

  test "should not be valid without employment_type" do
    employee = build(:employee, employment_type: nil)
    assert_not employee.valid?
  end

  test "should not be valid with invalid employment_type" do
    employee = build(:employee, employment_type: "freelance")
    assert_not employee.valid?
  end

  # === Scopes & Class Methods ===

  test "salary_stats_by_country returns min, max, avg for a country" do
    create(:employee, country: "India", salary: 50000)
    create(:employee, country: "India", salary: 100000)
    create(:employee, country: "India", salary: 75000)
    create(:employee, country: "USA", salary: 200000)

    stats = Employee.salary_stats_by_country("India")
    assert_equal 50000.to_d, stats[:min]
    assert_equal 100000.to_d, stats[:max]
    assert_equal 75000.to_d, stats[:avg]
    assert_equal 3, stats[:count]
  end

  test "average_salary_by_title_and_country returns correct average" do
    create(:employee, job_title: "Software Engineer", country: "India", salary: 60000)
    create(:employee, job_title: "Software Engineer", country: "India", salary: 80000)
    create(:employee, job_title: "Designer", country: "India", salary: 50000)

    avg = Employee.average_salary_by_title_and_country("Software Engineer", "India")
    assert_equal 70000.to_d, avg
  end

  test "average_salary_by_title_and_country returns nil when no match" do
    avg = Employee.average_salary_by_title_and_country("NonExistent", "Nowhere")
    assert_nil avg
  end

  test "salary_distribution_by_department returns correct data" do
    create(:employee, department: "Engineering", country: "India", salary: 80000)
    create(:employee, department: "Engineering", country: "India", salary: 90000)
    create(:employee, department: "HR", country: "India", salary: 50000)

    result = Employee.salary_distribution_by_department("India")
    eng = result.find { |r| r["department"] == "Engineering" }
    assert_not_nil eng
    assert_equal 2, eng["employee_count"]
  end
end
