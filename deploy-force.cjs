const { Client } = require('ssh2');
const path = require('path');
const fs = require('fs');

const c = new Client();
const localFile = path.join(__dirname, 'release', 'stdqs.zip');
const remoteFile = '/opt/zjsafe-html/stdqs.zip';
const remoteDir = '/opt/zjsafe-html';
const projectName = 'stdqs';

function exec(cmd) {
  return new Promise((resolve, reject) => {
    c.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '', errOut = '';
      stream.on('data', d => out += d);
      stream.stderr.on('data', d => errOut += d);
      stream.on('close', (code) => resolve({ code, out, errOut }));
    });
  });
}

c.on('ready', async () => {
  console.log('[1/5] Connected to server\n');

  // 先检查并删除旧目录
  console.log('[2/5] Removing old directory...');
  await exec('rm -rf ' + remoteDir + '/' + projectName);
  console.log('  Old directory removed.\n');

  const fileSize = fs.statSync(localFile).size;
  console.log('[3/5] Uploading stdqs.zip (' + (fileSize / 1024).toFixed(0) + ' KB)...');

  const sftp = await new Promise((resolve, reject) => {
    c.sftp((err, sftp) => err ? reject(err) : resolve(sftp));
  });

  await new Promise((resolve, reject) => {
    sftp.fastPut(localFile, remoteFile, (err) => err ? reject(err) : resolve());
  });
  console.log('  Upload complete.\n');

  // Create directory and extract zip
  console.log('[4/5] Creating directory and extracting...');
  await exec('mkdir -p ' + remoteDir + '/' + projectName);
  const unzipCmd = 'cd ' + remoteDir + '/' + projectName + ' && unzip -o ' + remoteFile;
  const ext = await exec(unzipCmd);
  
  if (ext.code !== 0 && !ext.out.includes('inflating:')) {
    console.error('  Unzip failed:', ext.errOut);
    console.error('  Output:', ext.out);
    c.end();
    return;
  }
  console.log('  Extracted successfully.\n');
  
  await exec('rm -f ' + remoteFile);
  const ls = await exec('ls -lh ' + remoteDir + '/' + projectName + ' | head -10');
  console.log('  Files in directory:');
  console.log(ls.out);

  // Check Cockpit CSS file timestamp
  console.log('\n[5/5] Checking file timestamps...');
  const statRes = await exec('stat ' + remoteDir + '/' + projectName + '/assets/Cockpit-yOOwTEif.css | grep Modify');
  console.log('  Cockpit CSS modification time:');
  console.log(statRes.out);

  // Reload nginx
  console.log('\n[6/6] Reloading nginx...');
  const reloadRes = await exec('/opt/nginx/sbin/nginx -s reload');
  if (reloadRes.code !== 0) {
    console.error('  Reload failed:', reloadRes.errOut);
  } else {
    console.log('  Nginx reloaded successfully.');
  }

  console.log('\n✅ Deploy complete! Access at: http://114.107.227.158:81/stdqs/');
  c.end();
});

c.on('error', (err) => {
  console.error('❌ Connection error:', err.message);
});

c.connect({
  host: '114.107.227.158',
  port: 22,
  username: 'root',
  password: 'Hescah@123'
});
