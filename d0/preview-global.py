"""Owner-only D0 preview. Relay only OpenFreeMap metadata, numeric tiles and label glyphs."""
import argparse,json,re,subprocess
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--port',type=int,default=3000)
args=parser.parse_args()
class Preview(BaseHTTPRequestHandler):
 def do_GET(self):
  path=urlsplit(self.path).path
  if path in ('/','/index.html'):
   body=(ROOT/'AEGIS-D0.html').read_bytes().replace(b'<head>',b'<head><meta name="aegis-map-relay" content="enabled">',1)
   mime='text/html'
  elif path=='/AEGIS-London-atlas.zip':
   body=(ROOT.parents[1]/'AEGIS-London-atlas.zip').read_bytes();mime='application/zip'
  elif re.fullmatch(r'/basemap/(planet|planet/[0-9]{8}_[0-9]{6}_pt/(?:[0-9]|1[0-4])/[0-9]{1,5}/[0-9]{1,5}\.pbf|fonts/Noto(?:%20| )Sans(?:%20| )Regular/[0-9]{1,5}-[0-9]{1,5}\.pbf)',path):
   target='https://tiles.openfreemap.org'+path[len('/basemap'):]
   try:body=subprocess.check_output(['curl','-fsS','--compressed','--retry','1','--max-time','15',target])
   except subprocess.CalledProcessError:self.send_error(502,'Map data unavailable');return
   mime='application/json' if path.endswith('/planet') else 'application/x-protobuf'
  else:self.send_error(404);return
  self.send_response(200);self.send_header('Content-Type',mime);self.send_header('Content-Length',len(body))
  if '/basemap/' in path:self.send_header('Cache-Control','private, max-age=300' if path.endswith('/planet') else 'private, max-age=86400')
  self.end_headers()
  try:self.wfile.write(body)
  except (BrokenPipeError,ConnectionResetError):pass
ThreadingHTTPServer(('0.0.0.0',args.port),Preview).serve_forever()
