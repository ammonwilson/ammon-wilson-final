const routes = require('../backend');
const path = require('path');

describe('index route', () => {
  test('serves the index page', () => {
    const res = {
      sendFile: jest.fn()
    };

    routes.index({}, res);

    expect(res.sendFile).toHaveBeenCalledWith(
      path.join(__dirname, '..', 'index.html')
    );
  });
});
