const { Client } = require('ssh2');

const conn = new Client();

conn.on('ready', () => {
  console.log('Connected to server\n');
  
  // 停止并重新启动 Nginx（完全重启）
  console.log('[1/3] Stopping nginx...');
  conn.exec('/opt/nginx/sbin/nginx -s stop', (err, stream) => {
    if (err) throw err;
    
    let output = '';
    stream.on('close', () => {
      console.log('  Nginx stopped.\n');
      
      console.log('[2/3] Starting nginx...');
      conn.exec('/opt/nginx/sbin/nginx', (err2, stream2) => {
        if (err2) throw err2;
        
        let output2 = '';
        stream2.on('data', data => output2 += data.toString());
        stream2.on('close', () => {
          console.log('  Nginx started.\n');
          
          console.log('[3/3] Verifying nginx status...');
          conn.exec('ps aux | grep nginx | grep -v grep', (err3, stream3) => {
            if (err3) throw err3;
            
            let output3 = '';
            stream3.on('data', data => output3 += data.toString());
            stream3.on('close', () => {
              if (output3.trim()) {
                console.log('  ✅ Nginx is running:');
                console.log(output3);
              } else {
                console.log('  ❌ Nginx is NOT running');
              }
              
              console.log('\n✅ Nginx fully restarted!');
              console.log('Please clear your browser cache and refresh: http://114.107.227.158:81/stdqs/');
              conn.end();
            });
          });
        });
      });
    }).on('data', data => output += data.toString());
  });
}).connect({
  host: '114.107.227.158',
  port: 22,
  username: 'root',
  password: 'Hescah@123'
});
