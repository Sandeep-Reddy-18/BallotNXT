from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from config import Config
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_socketio import SocketIO, join_room

db = SQLAlchemy()
bcrypt = Bcrypt()
jwt = JWTManager()
socketio = SocketIO()
limiter = Limiter(
    key_func=get_remote_address, # Use the user's IP address as the key
    default_limits=["20000 per day", "1000 per hour"] # A default limit for all routes
)


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    socketio.init_app(app)
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    limiter.init_app(app)

    from .routes.voter_routes import voters_bp
    from .routes.employee_routes import employees_bp
    from .routes.auth_routes import auth_bp
    from .routes.admin_routes import admin_bp

    from .routes.main_routes import main_bp
    
    app.register_blueprint(voters_bp, url_prefix='/api/voters')
    app.register_blueprint(employees_bp, url_prefix='/api/employees')
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(main_bp)
    from . import sockets

    return app