# DelTruck System - React

A comprehensive delivery and trucking management system built with React, Vite, and Tailwind CSS for Shirley's Trucking Services.

## 🚀 Features

### Admin Dashboard

- **Dashboard Analytics**: View real-time delivery statistics and success rates
- **Order Management**: Search, filter, and sort orders by various criteria
- **User Management**: Create, edit, and manage staff accounts
- **Report Generation**: Generate and download PDF reports
- **Profile Management**: Update admin profile and account settings

### Staff Dashboard

- **Delivery Management**: View and update delivery statuses
- **Order Creation**: Create new delivery orders
- **Notifications**: Real-time notification system
- **Profile Management**: Manage personal profile and settings

### General Features

- **Mobile Responsive**: Fully responsive design with hamburger menu for mobile devices
- **QR Code Generation**: Generate QR codes for deliveries
- **Delivery Verification**: Verify deliveries with QR scanning
- **Authentication**: Secure login system with bcrypt password hashing

## 🗄️ Database

This application supports two storage modes:

1. **Supabase** (Recommended for production): Cloud database with real-time sync
2. **localStorage** (Fallback): Browser-based storage for development

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for Supabase setup instructions.

## 🔐 Default Credentials

### Admin Access

- **Username:** `admin`
- **Password:** `admin123`

### Staff Access

- **Username:** `staff`
- **Password:** `staff123`

> 📝 See [CREDENTIALS.md](./CREDENTIALS.md) for detailed credential information.

## 🛠️ Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd DelTruck-System-react
```

2. Install dependencies:

```bash
npm install
```

3. Set up Supabase (optional but recommended for production):

   See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions.
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
   
   **Note**: If Supabase is not configured, the app will use localStorage as a fallback.
   
   See [ENV_TEMPLATE.txt](./ENV_TEMPLATE.txt) for a template.

4. Run the development server:

```bash
npm run dev
```

5. Open your browser and navigate to:

```
http://localhost:5173
```

## 📦 Technologies Used

- **React** - Frontend framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **bcryptjs** - Password hashing
- **jsPDF** - PDF generation
- **QRCode.react** - QR code generation
- **Supabase** - Cloud database (optional, recommended for production)
- **LocalStorage** - Data persistence (fallback)
- **Zustand** - State management

## 📱 Mobile Responsive Design

The application is fully mobile responsive with:

- Hamburger menu for mobile navigation
- Slide-in sidebar with smooth animations
- Responsive tables with horizontal scrolling
- Adaptive forms and modals
- Touch-friendly buttons and controls

## 🗂️ Project Structure

```
DelTruck-System-react/
├── src/
│   ├── components/
│   │   ├── AdminDashboard.jsx
│   │   ├── StaffDashboard.jsx
│   │   ├── Header.jsx
│   │   ├── LoginModal.jsx
│   │   ├── MainContent.jsx
│   │   ├── DeliveryReceivedForm.jsx
│   │   ├── Verification.jsx
│   │   ├── QRCodeGenerator.jsx
│   │   └── ...
│   ├── assets/
│   │   ├── deltrack-logo.png
│   │   └── shirleys-background.png
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── CREDENTIALS.md
├── package.json
└── README.md
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 📋 User Management

Admins can:

- Create new staff and admin accounts
- Edit user information (name, email, username)
- Activate/deactivate user accounts
- Reset user passwords
- Delete user accounts

## 📊 Reporting

The system can generate comprehensive PDF reports including:

- Total deliveries statistics
- Completed, pending, and rejected deliveries
- Recent activities
- Delivery details

## 🔒 Security Notes

- All passwords are hashed using bcrypt (salt rounds: 10)
- Backup admin and staff accounts are always available
- Session management via React state
- Data persistence using Supabase (production) or localStorage (development)

> ⚠️ **Important**: This is a demonstration application. For production use:
>
> - Set up Supabase for cloud database (see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md))
> - Implement proper backend authentication
> - Use secure HTTPS connections
> - Store sensitive data in environment variables
> - Implement rate limiting and CSRF protection
> - Enable Row Level Security (RLS) in Supabase for production
> - Use Supabase Auth instead of custom password storage

## 👨‍💻 Development

Created by: klintmichael

## 📄 License

All rights reserved © 2025 Shirley's Trucking Services

---

For any issues or questions, please contact the system administrator.
