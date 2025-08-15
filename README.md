# Part Master ERP System

A full-stack web application for managing CTL (Cut-To-Length) parts and Assembly parts in an ERP system. This application allows users to create, read, update, and delete parts, as well as manage bill of materials (BOM) for assembly parts.

## Technology Stack

- **Frontend**: React.js with Tailwind CSS
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL with Sequelize ORM

## Features

- Two types of parts management: CTL parts and Assembly parts
- Complete CRUD operations for both part types
- BOM management for Assembly parts
- BOM breakdown functionality to view all base components
- Search and filtering capabilities
- Responsive UI with Tailwind CSS

## Project Structure

```
├── backend/                # Backend Express.js application
│   ├── src/
│   │   ├── config/         # Database and configuration files
│   │   ├── controllers/    # API controllers
│   │   ├── models/         # Sequelize models
│   │   ├── routes/         # API routes
│   │   ├── app.js          # Express application setup
│   │   └── server.js       # Server entry point
│   ├── .env                # Environment variables
│   └── package.json        # Backend dependencies
│
└── frontend/              # Frontend React application
    ├── src/
    │   ├── components/     # React components
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   ├── App.jsx         # Main App component
    │   └── main.jsx        # Entry point
    ├── index.html          # HTML template
    ├── package.json        # Frontend dependencies
    └── vite.config.js      # Vite configuration
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_USER=your_username
DB_PASS=your_password
DB_NAME=part_master_db
```

### Database Setup

1. Create a PostgreSQL database named `part_master_db`
2. Update the database connection details in `backend/.env` if needed

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Seed the database with sample data:

   ```bash
   npm run seed
   ```

4. Start the backend server:

   ```bash
   npm run dev
   ```
   
   The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   The application will open in your browser at `http://localhost:5173`

## API Endpoints

### Parts

- `GET /parts` - Get all parts with optional filtering
- `GET /parts/:partNo` - Get a single part by part number
- `POST /parts` - Create a new part
- `PUT /parts/:partNo` - Update a part
- `DELETE /parts/:partNo` - Delete a part

### BOM

- `GET /bom/:assemblyPartNo` - Get BOM breakdown for an assembly part

## Usage

1. **View Parts**: Navigate between CTL and Assembly tabs to view different part types
2. **Search**: Use the search bar to filter parts by part number
3. **Create Parts**: Click the "Create New Part" button to add a new part
4. **Edit/Delete Parts**: Use the action buttons in the parts table
5. **View BOM**: For assembly parts, click "Show BOM" to view components
6. **BOM Breakdown**: Click "View BOM Breakdown" to see all base CTL parts

## Production Deployment

### Backend

1. Set the `NODE_ENV` to `production` in the `.env` file
2. Configure proper database credentials for production
3. Deploy to your preferred hosting service

### Frontend

1. Build the production version:

   ```bash
   cd frontend
   npm run build
   ```

2. Deploy the contents of the `dist` directory to a static hosting service

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Verify your PostgreSQL service is running
   - Check that database credentials in `.env` are correct
   - Ensure the database `part_master_db` exists

2. **API Connection Issues**
   - Confirm the backend server is running on port 5000
   - Check for any CORS issues in the browser console
   - Verify API endpoints are correctly configured in frontend services

3. **Build Errors**
   - Clear node_modules and reinstall dependencies
   - Check for version compatibility issues in package.json
   - Ensure all required environment variables are set

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow the existing code style
- Write meaningful commit messages
- Comment your code where necessary
- Write tests for new features

## License

This project is licensed under the MIT License.
