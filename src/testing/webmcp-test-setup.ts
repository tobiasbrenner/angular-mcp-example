import { EnvironmentInjector, EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FakeModelContext,
  flushRegistrations,
  installFakeModelContext,
  uninstallFakeModelContext,
} from './fake-model-context';

/**
 * Installs a fresh fake `document.modelContext`, configures TestBed with the given providers
 * and creates the root injector (which runs the environment initializers that register tools).
 */
export async function setupWebMcpTest(
  providers: (Provider | EnvironmentProviders)[] = [],
): Promise<FakeModelContext> {
  const context = installFakeModelContext();
  TestBed.configureTestingModule({ providers });
  TestBed.inject(EnvironmentInjector);
  TestBed.tick();
  await flushRegistrations();
  return context;
}

export function teardownWebMcpTest(): void {
  TestBed.resetTestingModule();
  uninstallFakeModelContext();
}
