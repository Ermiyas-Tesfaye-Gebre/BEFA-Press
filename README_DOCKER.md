# Docker Deployment Instructions for BEFA Press

This guide explains how to deploy the BEFA Press application (Backend, Frontend, and Database) using Docker.

## Prerequisites

- **Docker Desktop** installed and running on your machine.

## Configuration

The setup uses `docker-compose.yml` which orchestrates:

1.  **MySQL Database**: Exposed on port `3307` (to avoid conflict with local MySQL on 3306).
2.  **Backend API**: Exposed on port `9090`.
3.  **Frontend**: Exposed on port `3000` (via Nginx).

Environment variables are pre-configured in `docker-compose.yml` for local development usage (password: `root`).

## How to Run

1.  **Stop Local Services**: Ensure you are not running the backend (`mvnw` or `start_app.bat`) or frontend (`npm run dev`) locally to avoid port conflicts, or simply use the Docker exposed ports.
    - _Note: Docker maps Backend to 9090 and Frontend to 3000, same as local dev defaults._

2.  **Build and Start**:
    Open a terminal in the project root (`c:\Users\Ermiyas\Desktop\BEFA Press`) and run:

    ```sh
    docker-compose up --build
    ```

    _The first build may take a few minutes as it downloads dependencies._

3.  **Access the Application**:
    - **Frontend**: [http://localhost:3000](http://localhost:3000)
    - **Backend API**: [http://localhost:9090/api/v1](http://localhost:9090/api/v1)
    - **Swagger UI**: [http://localhost:9090/swagger-ui.html](http://localhost:9090/swagger-ui.html)
    - **Database**: Connect via client to `localhost:3307` (User: `root`, Pass: `root`, DB: `befa_press`).

## Persistence

- Database data is persisted in a docker volume `mysql_data`.
- Uploaded files are persisted in `uploads_data`.

## Troubleshooting

- **Port Conflict**: If port 3000 or 9090 is in use, edit `docker-compose.yml` (e.g., change `"3000:80"` to `"4000:80"`).
- **Database Connection**: If Backend fails to connect, ensure the `mysqldb` service is healthy (`docker ps`).
