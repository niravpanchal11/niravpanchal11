import html
import os
import smtplib
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from chatbot_kb import get_response

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files (CSS, JS, images)
app.mount("/css", StaticFiles(directory="css"), name="css")
app.mount("/js", StaticFiles(directory="js"), name="js")
app.mount("/image", StaticFiles(directory="image"), name="image")

SENDER_EMAIL = os.getenv("SENDER_EMAIL", "your_email@gmail.com")
SENDER_PASSWORD = os.getenv("SENDER_PASSWORD", "your_app_password")
RECIPIENT_EMAIL = os.getenv("RECIPIENT_EMAIL", "niravpanchal9980@gmail.com")
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
# 587 = STARTTLS (default), 465 = implicit SSL
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))

class Message(BaseModel):
    message: str

class EmailRequest(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

@app.post("/chat")
async def chat(message: Message):
    user_message = message.message
    response = get_response(user_message)
    return {"response": response}

@app.post("/send-email")
async def send_email(request: EmailRequest):
    print(f"\n{'='*50}")
    print(f"📧 Received email request from: {request.name} ({request.email})")
    print(f"Subject: {request.subject}")
    print(f"{'='*50}\n")
    
    try:
        msg = MIMEMultipart()
        msg['From'] = SENDER_EMAIL
        msg['To'] = RECIPIENT_EMAIL
        msg['Subject'] = f"Portfolio Contact: {request.subject}"
        msg['Reply-To'] = request.email

        # Escape user input before putting it into the HTML email
        name = html.escape(request.name)
        email = html.escape(request.email)
        subject = html.escape(request.subject)
        message = html.escape(request.message)
        
        print(f"Sending email from {SENDER_EMAIL} to {RECIPIENT_EMAIL}")
        
        body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
                <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <h2 style="color: #4f46e5; border-bottom: 3px solid #4f46e5; padding-bottom: 10px;">New Message from Portfolio</h2>
                    
                    <div style="margin: 20px 0;">
                        <p><strong style="color: #333;">From:</strong> {name}</p>
                        <p><strong style="color: #333;">Email:</strong> {email}</p>
                        <p><strong style="color: #333;">Subject:</strong> {subject}</p>
                    </div>
                    
                    <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #4f46e5; margin: 20px 0;">
                        <h3 style="color: #4f46e5; margin-top: 0;">Message:</h3>
                        <p style="white-space: pre-wrap; color: #555;">{message}</p>
                    </div>
                    
                    <p style="color: #999; font-size: 0.9em; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px;">
                        This email was sent from your portfolio contact form.
                    </p>
                </div>
            </body>
        </html>
        """
        
        msg.attach(MIMEText(body, 'html'))
        
        print(f"Connecting to SMTP server: {SMTP_SERVER}:{SMTP_PORT}")
        
        if SMTP_PORT == 465:
            server_ctx = smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT, timeout=20)
        else:
            server_ctx = smtplib.SMTP(SMTP_SERVER, SMTP_PORT, timeout=20)

        with server_ctx as server:
            if SMTP_PORT != 465:
                server.starttls()
            print("SMTP connection established, logging in...")
            server.login(SENDER_EMAIL, SENDER_PASSWORD)
            print("Login successful, sending email...")
            server.send_message(msg)
            print("✅ Email sent successfully!")
        
        return {
            "success": True,
            "message": "Email sent successfully!",
            "status": 200
        }
    
    except Exception as e:
        print(f"❌ Error sending email: {str(e)}")
        return {
            "success": False,
            "message": f"Failed to send email: {str(e)}",
            "status": 500
        }

@app.get("/")
async def root():
    return FileResponse("index.html", media_type="text/html")

@app.get("/about")
async def about():
    return FileResponse("about.html", media_type="text/html")

@app.get("/about.html")
async def about_html():
    return FileResponse("about.html", media_type="text/html")

@app.get("/contact")
async def contact():
    return FileResponse("contact.html", media_type="text/html")

@app.get("/contact.html")
async def contact_html():
    return FileResponse("contact.html", media_type="text/html")

@app.get("/projects")
async def projects():
    return FileResponse("project.html", media_type="text/html")

@app.get("/project.html")
async def project_html():
    return FileResponse("project.html", media_type="text/html")

@app.get("/experience")
async def experience():
    return FileResponse("workexperience.html", media_type="text/html")

@app.get("/workexperience.html")
async def workexperience_html():
    return FileResponse("workexperience.html", media_type="text/html")

RESUME_FILE = "ai_ml_data_engineer_resume_nirav_panchal.pdf"

@app.get("/ai_ml_data_engineer_resume_nirav_panchal.pdf")
@app.get("/resume")
async def resume():
    return FileResponse(RESUME_FILE, media_type="application/pdf", filename="Nirav_Panchal_Resume.pdf",
                        content_disposition_type="inline")

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return FileResponse("image/favicon-32.png", media_type="image/png")

@app.get("/index.html")
async def index_html():
    return FileResponse("index.html", media_type="text/html")

@app.get("/api")
async def api_status():
    return {"message": "Nirav Panchal's Portfolio API is running!", "endpoints": ["/chat", "/send-email"]}

@app.get("/health")
async def health_check():
    return {"status": "ok", "chatbot": "running", "email_service": "running"}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    print("\n" + "="*60)
    print("🚀 Starting Portfolio Backend Services...")
    print("="*60)
    print(f"💬 Chatbot: POST /chat")
    print(f"📧 Email Service: POST /send-email")
    print(f"📧 Sender Email: {SENDER_EMAIL}")
    print(f"📬 Recipient Email: {RECIPIENT_EMAIL}")
    print(f"🌐 Server: http://127.0.0.1:{port}")
    print("="*60 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=port)
