const routes = require('../backend');

describe('index route', () => {
  test('renders the index page', () => {
    const res = {
      render: jest.fn()
    };

    routes.index({}, res);

    expect(res.render).toHaveBeenCalledWith('index');
  });
});
