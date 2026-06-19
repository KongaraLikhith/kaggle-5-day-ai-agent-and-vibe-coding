from flask import Flask, render_template, jsonify
import feedparser

app = Flask(__name__)

FEED_URL = 'https://docs.cloud.google.com/feeds/bigquery-release-notes.xml'

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/notes')
def get_notes():
    # Parse the feed
    feed = feedparser.parse(FEED_URL)
    entries = []
    for entry in feed.entries:
        # Extract date from published or updated field
        date_str = entry.get('published', entry.get('updated', ''))
        
        entries.append({
            'title': entry.title,
            'link': entry.link,
            'published': date_str,
            'summary': entry.get('summary', '')
        })
    return jsonify(entries)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
