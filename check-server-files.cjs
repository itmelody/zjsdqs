const { Client } = require('ssh2');

const conn = new Client();

conn.on('ready', () => {
  console.log('[1/2] Connected to server\n');
  
  // 检查 Cockpit.js 文件
  conn.exec('ls -lh /opt/zjsafe-html/stdqs/assets/ | grep "Cockpit.*\\.js$" | head -2', (err, stream) => {
    if (err) throw err;
    
    let output = '';
    stream.on('data', (data) => {
      output += data.toString();
    });
    
    stream.on('close', () => {
      console.log('[2/2] Server files:');
      console.log(output);
      
      // 检查文件内容是否包含 emergency-map-controls
      conn.exec('grep -l "emergency-map-controls" /opt/zjsafe-html/stdqs/assets/Cockpit-*.js 2>/dev/null | head -1', (err, stream) => {
        if (err) throw err;
        
        let foundFile = '';
        stream.on('data', (data) => {
          foundFile += data.toString().trim();
        });
        
        stream.on('close', () => {
          if (foundFile) {
            console.log('\n✅ File contains "emergency-map-controls":', foundFile);
          } else {
            console.log('\n❌ No file found containing "emergency-map-controls"');
          }
          conn.end();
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
