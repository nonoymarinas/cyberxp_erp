import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CxpChartBarApp } from './cxp-chart-bar-app';

describe('Attendance bar chart', () => {
  const observe = vi.fn();
  const disconnect = vi.fn();

  beforeEach(() => {
    observe.mockClear();
    disconnect.mockClear();
    vi.stubGlobal('ResizeObserver', class {
      observe = observe;
      disconnect = disconnect;
    });
    // This test exercises the details panel and observer lifecycle, not canvas pixels.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('selects the latest day and releases its observer on destroy', () => {
    const fixture = TestBed.createComponent(CxpChartBarApp);
    const latest = { day: 'Tue', date: '2026-12-08', present: 7, late: 2, absent: 1 };
    fixture.componentRef.setInput('data', [
      { day: 'Mon', date: '2026-12-07', present: 3, late: 1, absent: 1 },
      latest,
    ]);
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedDay).toEqual(latest);
    expect(fixture.componentInstance.selectedDayTotal).toBe(10);
    expect(observe).toHaveBeenCalledTimes(1);
    disconnect.mockClear();
    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
  });
});
