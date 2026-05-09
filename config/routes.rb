Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :employees do
        collection do
          get :salary_stats
          get :average_salary_by_title
          get :department_stats
          get :top_countries
        end
      end
    end
  end

  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
end
