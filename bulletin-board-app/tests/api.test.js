const api = require('../backend/api');
const events = require('../backend/events');

describe('API functions', () => {
  test('events returns all events', () => {
    const res = {
      json: jest.fn()
    };

    api.events({}, res);

    expect(res.json).toHaveBeenCalledWith(events);
  });

  test('event returns the requested event', () => {
    const req = {
      param: {
        eventId: 1
      }
    };

    const res = {
      json: jest.fn()
    };

    api.event(req, res);

    expect(res.json).toHaveBeenCalledWith(events[1]);
  });
});
