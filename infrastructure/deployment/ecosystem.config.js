module.exports = {
  apps: [
    {
      name: 'healthmate-backend',
      cwd: '/var/www/healthmate-ai/healthmate-backend',
      script: 'dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
      error_file: '/var/log/healthmate/backend-error.log',
      out_file: '/var/log/healthmate/backend-out.log',
      merge_logs: true,
      max_memory_restart: '512M',
    },
    {
      name: 'healthmate-frontend',
      cwd: '/var/www/healthmate-ai/healthmate-frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: '/var/log/healthmate/frontend-error.log',
      out_file: '/var/log/healthmate/frontend-out.log',
      merge_logs: true,
      max_memory_restart: '512M',
    },
  ],
};
