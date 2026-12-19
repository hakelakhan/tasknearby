$ node -v
v26.15.0
npm create vite@latest
vite v9.4.1


##For routing 

add dependency react-router library 
npm install react-router

Then in App.tsx 

instead of
return nothing 
<BrowserRouter>
  <Routes>
    <Route path = "/login" element="{<LoginScreen/>} />
    <Route path = "/create-task-form" element="{<CreateTaskScreen/>} />
  </Routes>
</BrowserRouter>


##Target Directory structure 

task-app-frontend/
│
├── public/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── app/
│   │   ├── AppProviders.tsx
│   │   └── AppConfig.ts
│   │
│   ├── routes/
│   │   ├── AppRoutes.tsx
│   │   ├── PublicRoutes.tsx
│   │   ├── SecuredRoutes.tsx
│   │   └── ProtectedRoute.tsx
│   │
│   ├── screens/
│   │   ├── public/
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── ExploreTasksScreen.tsx
│   │   │
│   │   └── secured/
│   │       ├── DashboardScreen.tsx
│   │       ├── CreateTaskScreen.tsx
│   │       ├── MyTasksScreen.tsx
│   │       ├── TaskDetailsScreen.tsx
│   │       ├── TrackingScreen.tsx
│   │       ├── CollectEvidenceScreen.tsx
│   │       └── ProfileScreen.tsx
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── dtos/
│   │   │   └── hooks/
│   │   │
│   │   ├── tasks/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── dtos/
│   │   │   └── hooks/
│   │   │
│   │   ├── tracking/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── dtos/
│   │   │   └── hooks/
│   │   │
│   │   └── evidence/
│   │       ├── components/
│   │       ├── services/
│   │       └── dtos/
│   │
│   ├── services/
│   │   └── api/
│   │       ├── apiClient.ts
│   │       ├── apiConfig.ts
│   │       └── apiError.ts
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── Header/
│   │   │   ├── Footer/
│   │   │   ├── Sidebar/
│   │   │   ├── Button/
│   │   │   └── Loader/
│   │   │
│   │   ├── layouts/
│   │   │   ├── PublicLayout.tsx
│   │   │   └── SecuredLayout.tsx
│   │   │
│   │   ├── hooks/
│   │   ├── dtos/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
│
├── package.json
└── vite.config.ts



npm install tailwindcss @tailwindcss/vite
npm install daisyui@latest