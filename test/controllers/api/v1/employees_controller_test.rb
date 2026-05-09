require "test_helper"

class Api::V1::EmployeesControllerTest < ActionDispatch::IntegrationTest
  setup do
    @employee = create(:employee)
  end

  # === INDEX ===
  test "GET /api/v1/employees returns list of employees" do
    get api_v1_employees_url
    assert_response :success
    json = JSON.parse(response.body)
    assert json.key?("employees")
    assert json.key?("meta")
  end

  test "GET /api/v1/employees supports pagination" do
    create_list(:employee, 5)
    get api_v1_employees_url, params: { page: 1, per_page: 3 }
    assert_response :success
    json = JSON.parse(response.body)
    assert_equal 3, json["employees"].length
  end

  test "GET /api/v1/employees supports search by name" do
    create(:employee, full_name: "Varsha Raikwar")
    get api_v1_employees_url, params: { search: "Varsha" }
    assert_response :success
    json = JSON.parse(response.body)
    assert json["employees"].any? { |e| e["full_name"].include?("Varsha") }
  end

  test "GET /api/v1/employees supports filter by country" do
    create(:employee, country: "Japan")
    get api_v1_employees_url, params: { country: "Japan" }
    assert_response :success
    json = JSON.parse(response.body)
    json["employees"].each { |e| assert_equal "Japan", e["country"] }
  end

  # === SHOW ===
  test "GET /api/v1/employees/:id returns employee" do
    get api_v1_employee_url(@employee)
    assert_response :success
    json = JSON.parse(response.body)
    assert_equal @employee.full_name, json["full_name"]
  end

  test "GET /api/v1/employees/:id returns 404 for missing employee" do
    get api_v1_employee_url(id: 999999)
    assert_response :not_found
  end

  # === CREATE ===
  test "POST /api/v1/employees creates employee with valid data" do
    employee_params = {
      employee: attributes_for(:employee, email: "new_unique@example.com")
    }
    assert_difference("Employee.count", 1) do
      post api_v1_employees_url, params: employee_params
    end
    assert_response :created
  end

  test "POST /api/v1/employees returns errors with invalid data" do
    post api_v1_employees_url, params: { employee: { full_name: "" } }
    assert_response :unprocessable_entity
    json = JSON.parse(response.body)
    assert json.key?("errors")
  end

  # === UPDATE ===
  test "PATCH /api/v1/employees/:id updates employee" do
    patch api_v1_employee_url(@employee), params: { employee: { salary: 999999 } }
    assert_response :success
    @employee.reload
    assert_equal 999999.to_d, @employee.salary
  end

  test "PATCH /api/v1/employees/:id returns errors with invalid data" do
    patch api_v1_employee_url(@employee), params: { employee: { salary: -1 } }
    assert_response :unprocessable_entity
  end

  # === DELETE ===
  test "DELETE /api/v1/employees/:id deletes employee" do
    assert_difference("Employee.count", -1) do
      delete api_v1_employee_url(@employee)
    end
    assert_response :no_content
  end

  # === SALARY INSIGHTS ===
  test "GET /api/v1/employees/salary_stats returns stats for country" do
    create(:employee, country: "India", salary: 50000)
    create(:employee, country: "India", salary: 100000)
    get salary_stats_api_v1_employees_url, params: { country: "India" }
    assert_response :success
    json = JSON.parse(response.body)
    assert json.key?("country")
    assert json.key?("min")
    assert json.key?("max")
    assert json.key?("avg")
  end

  test "GET /api/v1/employees/average_salary_by_title returns average" do
    create(:employee, country: "India", job_title: "Engineer", salary: 60000)
    create(:employee, country: "India", job_title: "Engineer", salary: 80000)
    get average_salary_by_title_api_v1_employees_url, params: { country: "India", job_title: "Engineer" }
    assert_response :success
    json = JSON.parse(response.body)
    assert json.key?("average_salary")
  end

  test "GET /api/v1/employees/department_stats returns department data" do
    create(:employee, country: "India", department: "Engineering", salary: 80000)
    get department_stats_api_v1_employees_url, params: { country: "India" }
    assert_response :success
  end

  test "GET /api/v1/employees/top_countries returns top countries" do
    create(:employee, country: "USA", salary: 150000)
    create(:employee, country: "India", salary: 50000)
    get top_countries_api_v1_employees_url
    assert_response :success
  end
end
