
from app import create_app, socketio

app = create_app()


import warnings
warnings.filterwarnings("ignore")
warnings.filterwarnings("ignore", message="Using the in-memory storage for tracking rate limits*")

import logging
logging.getLogger("tensorflow").setLevel(logging.ERROR)


if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port='5000')