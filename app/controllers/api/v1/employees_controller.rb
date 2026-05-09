module Api
  module V1
    class EmployeesController < ApplicationController
      before_action :set_employee, only: [ :show, :update, :destroy ]

      # GET /api/v1/employees
      def index
        employees = Employee.all
        employees = employees.where("full_name ILIKE ?", "%#{params[:search]}%") if params[:search].present?
        employees = employees.by_country(params[:country]) if params[:country].present?
        employees = employees.by_job_title(params[:job_title]) if params[:job_title].present?
        employees = employees.by_department(params[:department]) if params[:department].present?

        per_page = (params[:per_page] || 25).to_i
        page = (params[:page] || 1).to_i
        total = employees.count
        employees = employees.order(:full_name).offset((page - 1) * per_page).limit(per_page)

        render json: {
          employees: employees,
          meta: {
            current_page: page,
            per_page: per_page,
            total_count: total,
            total_pages: (total.to_f / per_page).ceil
          }
        }
      end

      # GET /api/v1/employees/:id
      def show
        render json: @employee
      end

      # POST /api/v1/employees
      def create
        employee = Employee.new(employee_params)
        if employee.save
          render json: employee, status: :created
        else
          render json: { errors: employee.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # PATCH /api/v1/employees/:id
      def update
        if @employee.update(employee_params)
          render json: @employee
        else
          render json: { errors: @employee.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # DELETE /api/v1/employees/:id
      def destroy
        @employee.destroy
        head :no_content
      end

      # GET /api/v1/employees/salary_stats?country=India
      def salary_stats
        if params[:country].blank?
          return render json: { error: "country is required" }, status: :bad_request
        end
        stats = Employee.salary_stats_by_country(params[:country])
        if stats
          render json: stats
        else
          render json: { message: "No data found" }, status: :not_found
        end
      end

      # GET /api/v1/employees/average_salary_by_title?country=India&job_title=Engineer
      def average_salary_by_title
        avg = Employee.average_salary_by_title_and_country(params[:job_title], params[:country])
        if avg
          render json: { job_title: params[:job_title], country: params[:country], average_salary: avg }
        else
          render json: { message: "No data found" }, status: :not_found
        end
      end

      # GET /api/v1/employees/department_stats?country=India
      def department_stats
        stats = Employee.salary_distribution_by_department(params[:country])
        render json: stats
      end

      # GET /api/v1/employees/top_countries
      def top_countries
        result = Employee.top_countries_by_avg_salary(params[:limit] || 10)
        render json: result
      end

      private

      def set_employee
        @employee = Employee.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Employee not found" }, status: :not_found
      end

      def employee_params
        params.require(:employee).permit(
          :full_name, :job_title, :department, :country,
          :salary, :email, :date_of_joining, :employment_type
        )
      end
    end
  end
end
