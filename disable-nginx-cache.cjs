const { Client } = require('ssh2');

const conn = new Client();

conn.on('ready', () => {
  console.log('[1/3] Connected to server');
  
  // 查找 stdqs 的 nginx 配置
  conn.exec('grep -r "location /stdqs" /etc/nginx/', (err, stream) => {
    if (err) throw err;
    
    let configPath = '';
    stream.on('data', (data) => {
      const match = data.toString().match(/(\/etc\/nginx[^\s:]+):/);
      if (match) configPath = match[1];
    });
    
    stream.on('close', () => {
      if (!configPath) {
        console.log('Could not find nginx config for /stdqs');
        conn.end();
        return;
      }
      
      console.log('[2/3] Found config:', configPath);
      
      // 备份原配置
      conn.exec(`cp ${configPath} ${configPath}.bak`, (err, stream) => {
        if (err) throw err;
        
        stream.on('close', () => {
          // 添加禁用缓存的配置
          conn.exec(`sed -i '/location \\/stdqs/a\\    add_header Cache-Control "no-cache, no-store, must-revalidate";\\n    add_header Pragma "no-cache";\\n    add_header Expires "0";' ${configPath}`, (err, stream) => {
            if (err) throw err;
            
            stream.on('close', () => {
              console.log('[3/3] Added cache-control headers');
              
              // 重载 nginx
              conn.exec('/usr/sbin/nginx -t && /usr/sbin/nginx -s reload', (err, stream) => {
                if (err) throw err;
                
                stream.on('close', () => {
                  console.log('✅ Nginx reloaded with cache disabled');
                  conn.end();
                });
              });
            });
          });
        });
      });
    });
  });
}).connect({
  host: '114.107.227.158',
  port: 22,
  username: 'root',
  password: 'Hescah@123'
});
