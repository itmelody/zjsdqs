const { Client } = require('ssh2');
const path = require('path');
const fs = require('fs');

const c = new Client();
let totalFiles = 0;
let uploadedFiles = 0;

function countFiles(dir) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const lp = path.join(dir, item);
    if (fs.statSync(lp).isDirectory()) countFiles(lp);
    else totalFiles++;
  }
}

  c.on('ready', () => {
  console.log('Connected to server');

  const localDir = path.join(__dirname, 'dist');
  const remoteDir = '/opt/zjsafe-html/stdqs';

  countFiles(localDir);
  console.log('Found ' + totalFiles + ' files to upload');

  c.sftp((e, sftp) => {
    if (e) { console.error('SFTP error:', e); c.end(); return; }

    // 异步建目录：ssh2 的 sftp 无同步 mkdirSync（旧写法被 try/catch 吞掉导致新目录静默丢失）
    function mkdirp(remotePath) {
      return new Promise((resolve) => {
        sftp.mkdir(remotePath, (err) => {
          if (!err) return resolve();
          // 已存在或其他情况，用 stat 确认是否为目录
          sftp.stat(remotePath, (err2, stats) => {
            resolve(!err2 && stats.isDirectory());
          });
        });
      });
    }

    function putFile(lp, rp) {
      return new Promise((resolve) => {
        sftp.fastPut(lp, rp, (err) => {
          if (err) console.error('Upload error:', lp, err.message || err);
          else {
            uploadedFiles++;
            if (uploadedFiles % 20 === 0 || uploadedFiles === totalFiles) {
              console.log('Progress: ' + uploadedFiles + '/' + totalFiles);
            }
          }
          resolve();
        });
      });
    }

    async function uploadDir(local, remote) {
      const ok = await mkdirp(remote);
      if (!ok) { console.error('mkdir failed:', remote); return; }
      const items = fs.readdirSync(local);
      for (const item of items) {
        const lp = path.join(local, item);
        const rp = remote + '/' + item;
        if (fs.statSync(lp).isDirectory()) {
          await uploadDir(lp, rp);
        } else {
          await putFile(lp, rp);
        }
      }
    }

    (async () => {
      await mkdirp('/opt/zjsafe-html');
      await mkdirp('/opt/zjsafe-html/stdqs');
      await uploadDir(localDir, remoteDir);
      console.log('All files uploaded. Reloading nginx...');
      c.exec('/opt/nginx/sbin/nginx -s reload', (execErr, execStream) => {
        if (execErr) { console.error('Exec error:', execErr); c.end(); return; }
        let execOut = '';
        execStream.on('data', d => execOut += d);
        execStream.stderr.on('data', d => execOut += d);
        execStream.on('close', () => {
          console.log('Nginx reloaded:', execOut || 'OK');
          console.log('Deploy complete!');
          c.end();
        });
      });
    })();
  });
});

c.on('error', (err) => {
  console.error('Connection error:', err.message);
});

c.connect({
  host: '114.107.227.158',
  port: 22,
  username: 'root',
  password: 'Hescah@123'
});
