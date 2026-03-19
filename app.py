from flask import Flask, render_template, request

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def do_login():
    return render_template('login.html')

@app.route('/cadastro')
def do_cadastro():
    return render_template('cadastro.html')

@app.route('/pokemon')
def do_pokemon():
    return render_template('pokemon.html')

if __name__ == '__main__':
    app.run(debug=True)