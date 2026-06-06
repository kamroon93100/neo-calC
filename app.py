from flask import Flask, request, jsonify
from flask_cors import CORS
import math

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

@app.route('/calculate', methods=['POST'])
def calculate():
    data = request.get_json()
    expression = data.get('expression', '')
    
    try:
        # Basic sanitization and safety check
        # In a real production app, use a proper parser like 'simpleeval' or 'numexpr'
        # for security. For this prototype, we'll handle standard math.
        
        # Replace visual symbols with python operators
        safe_expr = expression.replace('×', '*').replace('÷', '/')
        
        # Handle the infinity symbol if it's passed as a value
        if '∞' in safe_expr:
            result = "Infinity"
        elif 'LOG' in safe_expr.upper():
            # Example: LOG(100)
            val = float(safe_expr.upper().replace('LOG', '').strip('()'))
            result = math.log10(val)
        else:
            # Evaluate standard arithmetic
            result = eval(safe_expr, {"__builtins__": None}, {"math": math})
            
        return jsonify({"result": result, "status": "success"})
    except Exception as e:
        return jsonify({"result": "Error", "status": "error", "message": str(e)})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
