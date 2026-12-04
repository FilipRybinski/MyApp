import { TestBed } from '@angular/core/testing';
import { API_BASE_URL, apiUrl } from './api-base-url';

describe('apiUrl', () => {
  it('joins with exactly one slash', () => {
    expect(apiUrl('', 'Identity/SignIn')).toBe('/Identity/SignIn');
    expect(apiUrl('https://api.example.pl/', '/Identity/SignIn')).toBe(
      'https://api.example.pl/Identity/SignIn',
    );
  });

  it('defaults API_BASE_URL to same origin', () => {
    expect(TestBed.inject(API_BASE_URL)).toBe('');
  });
});
