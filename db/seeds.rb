# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

# Seed 10,000 employees using first_names.txt and last_names.txt
# Optimized with insert_all for bulk performance

puts "🚀 Starting seed..."
start_time = Time.now

first_names = File.readlines(Rails.root.join("db", "first_names.txt"), chomp: true)
last_names = File.readlines(Rails.root.join("db", "last_names.txt"), chomp: true)

COUNTRIES = %w[India USA UK Germany Canada Australia Japan France Brazil Singapore].freeze
JOB_TITLES = [
  "Software Engineer", "Senior Software Engineer", "Staff Engineer",
  "Product Manager", "Senior Product Manager",
  "Designer", "Senior Designer",
  "Data Analyst", "Data Scientist",
  "DevOps Engineer", "QA Engineer",
  "Engineering Manager", "HR Manager",
  "Finance Analyst", "Marketing Manager"
].freeze
DEPARTMENTS = %w[Engineering Product Design Data DevOps QA HR Finance Marketing].freeze
EMPLOYMENT_TYPES = %w[full_time part_time contract intern].freeze

# Salary ranges per country (realistic)
SALARY_RANGES = {
  "India" => 400_000..3_000_000,
  "USA" => 60_000..250_000,
  "UK" => 35_000..150_000,
  "Germany" => 40_000..140_000,
  "Canada" => 50_000..180_000,
  "Australia" => 55_000..190_000,
  "Japan" => 3_000_000..12_000_000,
  "France" => 35_000..130_000,
  "Brazil" => 30_000..120_000,
  "Singapore" => 40_000..160_000
}.freeze

TOTAL_EMPLOYEES = 10_000
BATCH_SIZE = 1_000

Employee.delete_all
puts "Cleared existing employees."

now = Time.current
email_counter = 0

(TOTAL_EMPLOYEES / BATCH_SIZE).times do |batch|
  employees = []
  BATCH_SIZE.times do
    email_counter += 1
    country = COUNTRIES.sample
    first = first_names.sample
    last = last_names.sample

    employees << {
      full_name: "#{first} #{last}",
      job_title: JOB_TITLES.sample,
      department: DEPARTMENTS.sample,
      country: country,
      salary: rand(SALARY_RANGES[country]),
      email: "emp#{email_counter}@company.com",
      date_of_joining: Date.today - rand(1..1825),
      employment_type: EMPLOYMENT_TYPES.sample,
      created_at: now,
      updated_at: now
    }
  end
  Employee.insert_all(employees)
  puts "  Batch #{batch + 1}: Inserted #{BATCH_SIZE} employees"
end

elapsed = (Time.now - start_time).round(2)
puts "✅ Seeded #{Employee.count} employees in #{elapsed} seconds"
