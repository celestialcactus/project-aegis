import {readFileSync,writeFileSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
const result=html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/,(_,url)=>'<script type="module">'+readFileSync('dist'+url,'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').replace(/<link[^>]+href="([^"]+\.css)"[^>]*>/,(_,url)=>'<style>'+readFileSync('dist'+url,'utf8')+'</style>')
writeFileSync('../index.html',result)

