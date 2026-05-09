class Employee < ApplicationRecord
  EMPLOYMENT_TYPES = %w[full_time part_time contract intern].freeze

  validates :full_name, presence: true
  validates :job_title, presence: true
  validates :department, presence: true
  validates :country, presence: true
  validates :salary, presence: true, numericality: { greater_than: 0 }
  validates :email, presence: true, uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :date_of_joining, presence: true
  validates :employment_type, presence: true, inclusion: { in: EMPLOYMENT_TYPES }

  scope :by_country, ->(country) { where(country: country) }
  scope :by_job_title, ->(job_title) { where(job_title: job_title) }
  scope :by_department, ->(department) { where(department: department) }

  def self.salary_stats_by_country(country)
    stats = by_country(country)
    return nil if stats.count.zero?
    {
      country: country,
      count: stats.count,
      min: stats.minimum(:salary),
      max: stats.maximum(:salary),
      avg: stats.average(:salary)&.round(2)
    }
  end

  def self.average_salary_by_title_and_country(job_title, country)
    by_country(country).by_job_title(job_title).average(:salary)&.round(2)
  end

  def self.salary_distribution_by_department(country)
    by_country(country)
      .group(:department)
      .select(
        "department",
        "COUNT(*) as employee_count",
        "MIN(salary) as min_salary",
        "MAX(salary) as max_salary",
        "ROUND(AVG(salary), 2) as avg_salary"
      )
  end

  def self.top_countries_by_avg_salary(limit = 10)
    group(:country)
      .select("country, ROUND(AVG(salary), 2) as avg_salary, COUNT(*) as employee_count")
      .order("avg_salary DESC")
      .limit(limit)
  end
end
