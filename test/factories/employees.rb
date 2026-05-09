FactoryBot.define do
  factory :employee do
    sequence(:full_name) { |n| "Employee #{n}" }
    job_title { ["Software Engineer", "Product Manager", "Designer", "Data Analyst", "DevOps Engineer"].sample }
    department { ["Engineering", "Product", "Design", "Data", "HR", "Finance"].sample }
    country { ["India", "USA", "UK", "Germany", "Canada"].sample }
    salary { Faker::Number.between(from: 30000, to: 200000).to_d }
    sequence(:email) { |n| "employee#{n}@example.com" }
    date_of_joining { Faker::Date.between(from: 5.years.ago, to: Date.today) }
    employment_type { "full_time" }
  end
end
