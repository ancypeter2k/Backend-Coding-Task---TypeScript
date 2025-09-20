# Assembly Inventory Management System

## Project Description

This is a backend service for managing assembly parts and inventory. It supports the creation of raw and assembled parts, manages their quantities, prevents circular dependencies in assembled parts, and ensures data consistency through atomic operations using transactions. The application is built with Node.js, Express, Sequelize (ORM for PostgreSQL), and TypeScript, adhering to Object-Oriented Programming principles.

## Setup Instructions

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/ancypeter2k/Backend-Coding-Task---TypeScript.git
    cd assembly-inventory
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the `assembly-inventory` directory with the following variables:

    ```
    PORT=5000
    DB_NAME=your_database_name
    DB_USER=your_database_user
    DB_PASSWORD=your_database_password
    DB_HOST=localhost
    JWT_SECRET=your_jwt_secret
    JWT_EXPIRES_IN=1h
    ```

4.  **Database Setup (PostgreSQL):**
    Ensure you have a PostgreSQL server running and create a database as specified in `DB_NAME`.

5.  **Run Migrations (Optional, for initial setup or schema changes):**
    The application will automatically synchronize the database schema on startup (`sequelize.sync({ alter: true })`).

6.  **Run the Application:**
    *   **Development Mode (with `ts-node` and `nodemon`):**
        ```bash
        npm run dev
        ```
    *   **Build and Run (Production-like):**
        ```bash
        npm run build
        npm start
        ```

## API Endpoints

The API provides the following endpoints for user authentication and part management:

### Authentication

*   **`POST /api/auth/register`**
    *   Registers a new user.
    *   **Request Body:** `{"$username": "string", "$password": "string", "$role": "CREATOR" | "VIEWER"}`
    *   **Response:** `{"$id": "string", "$username": "string", "$role": "CREATOR" | "VIEWER"}`

*   **`POST /api/auth/login`**
    *   Authenticates a user and returns a JWT token.
    *   **Request Body:** `{"$username": "string", "$password": "string"}`
    *   **Response:** `{"$token": "string"}`

### Part Management

*   **`POST /api/part`** (Requires `CREATOR` role)
    *   Creates a new part (raw or assembled).
    *   **Request Body (Raw Part):** `{"$name": "string", "$type": "RAW", "$quantity": "number"}`
    *   **Request Body (Assembled Part):** `{"$name": "string", "$type": "ASSEMBLED", "parts": [{"id": "string", "quantity": "number"}], "quantity": "number"}`
    *   **Response:** `{"$id": "string", "$name": "string", "$type": "RAW" | "ASSEMBLED", "$quantity": "number", "$parts": "SubPart[] | null"}`

*   **`POST /api/part/:partId`** (Requires `CREATOR` role)
    *   Adds quantity to an existing part's inventory. For assembled parts, it deducts from sub-parts.
    *   **URL Parameters:** `partId` (string)
    *   **Request Body:** `{"$quantity": "number"}`
    *   **Response:** `{"$status": "SUCCESS" | "FAILED", "$message"?: "string"}`

*   **`GET /api/part`** (Requires `CREATOR` or `VIEWER` role)
    *   Retrieves all parts.
    *   **Response:** `Part[]`

## Object-Oriented Programming (OOP) Principles

This application has been refactored to strictly adhere to the four pillars of Object-Oriented Programming, enhancing its maintainability, scalability, and robustness.

### 1. Encapsulation

Encapsulation is the bundling of data (attributes) and methods (functions) that operate on the data within a single unit or class, restricting direct access to some of the object's components, and providing controlled access via public methods.

*   **`User` and `Part` Models (`models/User.ts`, `models/Part.ts`):** These classes encapsulate their respective data (`id`, `username`, `password`, `role` for `User`; `id`, `name`, `type`, `quantity`, `parts` for `Part`) and the logic that manipulates this data (e.g., `User.validatePassword`). External modules interact with these models through well-defined interfaces without needing to know their internal database representation.

*   **`AuthController` and `PartController` (`controllers/authController.ts`, `controllers/partController.ts`):** These classes encapsulate the specific business logic for handling HTTP requests related to authentication and part management. They interact with the service layer but hide the intricate details of data processing and persistence from the routing layer.

*   **`PartService` (`services/partService.ts`):** This service class centralizes and encapsulates complex business logic such as `createPart`, `addToInventory`, `checkCircularDependency`, and `checkAndDeductSubParts`. Consumers of this service interact via its public methods, abstracting away the multi-step processes and internal state management.

### 2. Inheritance

Inheritance allows new classes (subclasses) to inherit properties and behaviors from existing classes (superclasses), promoting code reusability and establishing a natural hierarchy.

*   **`User` and `Part` extending `Model` from Sequelize (`models/User.ts`, `models/Part.ts`):** Both `User` and `Part` classes extend Sequelize's `Model` class. They inherit fundamental database interaction capabilities (e.g., `create`, `findByPk`, `findAll`, `save`) from `Model`, allowing them to leverage common ORM functionalities while implementing their domain-specific logic and attributes.

### 3. Polymorphism

Polymorphism, meaning "many forms," enables objects of different classes to be treated as objects of a common type. This is often achieved through interfaces or method overriding.

*   **Express Middleware (`middlewares/authMiddleware.ts`, `middlewares/roleMiddleware.ts`):** Both `authMiddleware` and `roleMiddleware` functions conform to the `express` middleware signature (`(req: Request, res: Response, next: NextFunction) => void`). This allows them to be used interchangeably within the Express application's request processing pipeline (`app.use()` or `router.use()`), despite having distinct internal implementations for authentication and role-based access control.

*   **Sequelize Model Interactions:** Generic Sequelize methods, such as those used within `sequelize.transaction`, can operate polymorphically on instances of `User` or `Part`. The ORM handles the specific data type based on the model instance provided, demonstrating how different model objects can respond to the same method calls (e.g., `findByPk`, `create`) in a type-safe and consistent manner.

### 4. Abstraction

Abstraction focuses on exposing only the essential features of an object while hiding its complex implementation details. It emphasizes "what" an object does rather than "how" it does it.

*   **Service Layer (`services/partService.ts`):** The `PartService` class provides a high-level abstraction for part-related operations. For example, when `PartController` invokes `partService.createPart()`, the controller is abstracted from the underlying complexities of ID generation, circular dependency checks, and database interactions. It only needs to know the method's purpose and its expected inputs/outputs.

*   **Sequelize ORM:** Sequelize itself is a powerful abstraction layer. Developers interact with high-level JavaScript/TypeScript objects (`User`, `Part`) and their methods, rather than writing intricate SQL queries directly. This abstraction simplifies database operations, allowing focus on application logic.

*   **Interfaces (`UserAttributes`, `PartAttributes`, `SubPart`):** TypeScript interfaces (`UserAttributes`, `PartAttributes`, `SubPart`) serve as contracts that define the structure and types of data. They specify the essential properties an object must have without dictating how those properties are implemented or stored, thus providing a clear level of abstraction for data structures.
