> This project is backend prototype framework for managing campus event.
> Node.js & Express – Provides the server framework to handle requests and responses efficiently.
> SQLite - This is a file based relational database to store all events
> UUID – Ensures unique identifiers for colleges, students, and events.
Features & Functionality :
> colleges and students - Add and retireves college records
> events - create events with details such as type,date etc
           cancel events when necessary
> attendance - marks attendance of students for specific events
> feedback - manages feedback of specific events given by students
> reports - manages student attendance , registrations , feedback and student participation.
How to run :
> Run the development server by using - npm run dev
> Access the API : http://localhost:3000
Endpoints : 
> colleges - POST /colleges - creates new college
             GET /colleges - retrieve all colleges
> students - POST /students - register new student
             GET /students - lists all students
> events - POST /events - Create a new event
           GET /events - Retrieve events
           POST /register - Register a student for an event
           POST /attendance - Mark attendance
> feedback - POST /feedback - posts a feedback