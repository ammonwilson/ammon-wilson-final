const app = require('../server');

let server;
let baseUrl;

beforeAll(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('Application integration tests', () => {
  test('Homepage loads successfully', async () => {
    const response = await fetch(`${baseUrl}/`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type'))
      .toContain('text/html');
  });

  test('Events API returns JSON', async () => {
    const response = await fetch(`${baseUrl}/api/events`);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type'))
      .toContain('application/json');
  });

  test('Events API returns three events', async () => {
    const response = await fetch(`${baseUrl}/api/events`);
    const events = await response.json();

    expect(events).toHaveLength(3);
  });

  test('Unknown route returns 404', async () => {
    const response = await fetch(`${baseUrl}/nonexistent`);

    expect(response.status).toBe(404);
  });
});

describe('Server environment configuration', () => {
  test.each(['development', 'production'])(
    'Initializes correctly in %s mode',
    (mode) => {
      const originalEnv = process.env.NODE_ENV;

      try {
        process.env.NODE_ENV = mode;

        jest.isolateModules(() => {
          const configuredApp = require('../server');
          expect(configuredApp.get('env')).toBe(mode);
        });
      } finally {
        if (originalEnv === undefined) {
          delete process.env.NODE_ENV;
        } else {
          process.env.NODE_ENV = originalEnv;
        }
      }
    }
  );
});

describe('Public file access', () => {
  test.each([
    '/app.js',
    '/site.css',
    '/node_modules/bootstrap/dist/css/bootstrap.min.css',
    '/node_modules/vue/dist/vue.min.js',
    '/node_modules/vue-resource/dist/vue-resource.min.js'
  ])('Allows required asset %s', async (asset) => {
    const response = await fetch(baseUrl + asset);
    expect(response.status).toBe(200);
  });

  test.each([
    '/server.js',
    '/package.json',
    '/backend/api.js',
    '/node_modules/bootstrap/dist/js/bootstrap.min.js'
  ])('Blocks internal file %s', async (file) => {
    const response = await fetch(baseUrl + file);
    expect(response.status).toBe(404);
  });
});
