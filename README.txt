Student Survey Application
Yara Alsakbani

Deployed URL: http://a0382ab888be74f9aa0d235f0e0df258-211853836.us-east-2.elb.amazonaws.com


Overview:
A full-stack Student Campus Survey application for GMU with CRUD operations. Students can submit, view, edit, and delete campus visit surveys manually or 
with the help of a conversational AI agent.

Stack:
React.js, FastAPI, MySQL (Amazon RDS), Docker, Kubernetes (Amazon EKS), Helm, LangGraph

Project Structure:
swe645-hw3/
 backend/      # FastAPI REST API & SQLModel ORM
 frontend/     # React.js app served by Nginx
 helm/         # Helm chart for Kubernetes deployment
 README.md

Running Locally:
For backend, visit http://localhost:8000/docs (shows Swagger UI).
For frontend, visit http://localhost:3000.

For detailed setup instructions and deployment, see "SWE 645 HW3 Details Document - Yara Alsakbani.pdf"