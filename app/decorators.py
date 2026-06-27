from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt

def roles_required(*roles):
    def wrapper(fn):
        @wraps(fn)
        def decorator(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            user_role = claims.get('department')
            print(claims)
            print(user_role)
            print(roles)

            if user_role in roles:
                return fn(*args, **kwargs)
            else:
                return jsonify(message=f'Access Forbidden: Requires following permissions {list(roles)}'), 403
            
        return decorator
    return wrapper