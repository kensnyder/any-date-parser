import { describe, expect, it } from 'bun:test';
import parser from '../main';

describe('readme claims', () => {
  for (const [input, expected] of [
    ['2016/09/24 17:41:28+0900', '2016-09-24T08:41:28.000Z'],
    ['Sat, 05 Mar 2016 23:59:59 +0200', '2016-03-05T21:59:59.000Z'],
    ['03/14/2020 17:41:28-09:00', '2020-03-15T02:41:28.000Z'],
    ['01 Jan 2020 17:41:28 GMT+03:00', '2020-01-01T14:41:28.000Z'],
  ]) {
    it(`should apply the offset in ${input}`, () => {
      expect(parser.fromString(input, 'en-US').toISOString()).toBe(expected);
    });
  }
  it('should apply a GMT offset to a Hungarian date', () => {
    const input = '2024. szeptember 27., péntek 10:44:41 GMT-6';
    expect(parser.fromString(input, 'hu-HU').toISOString()).toBe(
      '2024-09-27T16:44:41.000Z',
    );
  });
  for (const [input, offset] of [
    ['17:41:28-09:00', -540],
    ['17:41:28+0900', 540],
    ['17:41:28 GMT-9', -540],
  ] as const) {
    it(`should keep the offset out of date fields in ${input}`, () => {
      expect(parser.attempt(input, 'en-US')).toEqual({
        hour: 17,
        minute: 41,
        second: 28,
        offset,
      });
    });
  }
  it('should keep fractional seconds with an offset', () => {
    expect(parser.attempt('17:41:28.12+05:30', 'en-US')).toEqual({
      hour: 17,
      minute: 41,
      second: 28,
      millisecond: 120,
      offset: 330,
    });
  });
  it('should support 8-digit date', () => {
    const actual = parser.attempt('20160924', 'en-US');
    expect(actual).toEqual({
      year: 2016,
      month: 9,
      day: 24,
    });
  });
  it('should support early dates', () => {
    const actual = parser.attempt('0116-09-24', 'en-US');
    expect(actual).toEqual({
      year: 116,
      month: 9,
      day: 24,
    });
  });
  it('should support high dates', () => {
    const actual = parser.attempt('@8640000000000', 'en-US');
    expect(actual).toEqual({
      year: 275760,
      month: 9,
      day: 13,
      hour: 0,
      minute: 0,
      second: 0,
    });
  });
  it('should support fuzzy', () => {
    const actual = parser.attempt('On Wed 8 March in the year 2020', 'en-US');
    expect(actual).toEqual({
      year: 2020,
      month: 3,
      day: 8,
    });
  });
});
