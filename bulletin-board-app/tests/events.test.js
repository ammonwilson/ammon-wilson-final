const events = require('../backend/events');

describe('events data', () => {
  test('contains three events', () => {
    expect(events).toHaveLength(3);
  });

  test('first event contains the expected information', () => {
    expect(events[0]).toEqual({
      id: 1,
      title: 'Docker Workshop',
      detail: 'Linuxing in London ',
      date: '2017-11-21'
    });
  });
});
