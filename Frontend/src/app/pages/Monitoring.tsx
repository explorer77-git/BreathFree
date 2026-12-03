
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  Bluetooth,
  HeartPulse,
  Droplets,
  Gauge,
  RefreshCw,
  Wifi,
  Info,
} from 'lucide-react';

import { AppShell } from '../components/AppShell';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';

const API_URL = 'http://localhost:5000/api/sensors/latest';
const POLL_INTERVAL = 2000;
const CONNECTION_TIMEOUT = 15000;

interface DeviceReading {
  heartRate: number;
  spo2: number;
  systolicBP?: number | null;
  diastolicBP?: number | null;
  receivedAt: string;
}

export function Monitoring() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const returnState = location.state as {
    returnTo?: string;
    resumeStep?: number;
    formData?: Record<string, string | number>;
  } | null;

  const [deviceReading, setDeviceReading] =
    useState<DeviceReading | null>(null);

  const [lastReceivedAt, setLastReceivedAt] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [connectionError, setConnectionError] =
    useState<string | null>(null);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  // Fetch the latest sensor reading from the backend
  useEffect(() => {
    if (!user) return;

    let active = true;

    const fetchLatestReading = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(`Backend returned ${response.status}`);
        }

        const result = await response.json();

        if (!active) return;

        setConnectionError(null);

        if (result.success && result.data) {
          const reading = result.data as DeviceReading;
          const receivedTime = Date.parse(reading.receivedAt);

          if (
            typeof reading.heartRate !== 'number' ||
            typeof reading.spo2 !== 'number' ||
            !Number.isFinite(reading.heartRate) ||
            !Number.isFinite(reading.spo2) ||
            !Number.isFinite(receivedTime)
          ) {
            setConnectionError('The backend returned invalid sensor data.');
            return;
          }

          setDeviceReading(reading);
          setLastReceivedAt(receivedTime);

          try {
            sessionStorage.setItem(
              'breathfree_device_readings',
              JSON.stringify(reading)
            );
          } catch (error) {
            console.warn('Could not cache sensor reading:', error);
          }
        }
      } catch (error) {
        if (active) {
          setConnectionError(
            'Unable to reach the sensor API. Check that the backend is running.'
          );
          console.error('Could not fetch sensor readings:', error);
        }
      }
    };

    fetchLatestReading();

    const intervalId = window.setInterval(
      fetchLatestReading,
      POLL_INTERVAL
    );

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [user]);

  // Manually refresh the latest reading
  const handleRefresh = async () => {
    setLoading(true);

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Backend returned ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.data) {
        const reading = result.data as DeviceReading;
        const receivedTime = Date.parse(reading.receivedAt);

        if (
          typeof reading.heartRate !== 'number' ||
          typeof reading.spo2 !== 'number' ||
          !Number.isFinite(receivedTime)
        ) {
          throw new Error('Invalid sensor reading received.');
        }

        setDeviceReading(reading);
        setLastReceivedAt(receivedTime);
        setConnectionError(null);

        try {
          sessionStorage.setItem(
            'breathfree_device_readings',
            JSON.stringify(reading)
          );
        } catch (error) {
          console.warn('Could not cache sensor reading:', error);
        }
      } else {
        setConnectionError('No sensor reading has arrived yet.');
      }
    } catch (error) {
      setConnectionError('Could not refresh sensor readings.');
      console.error('Refresh failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const isDeviceConnected =
    lastReceivedAt !== null &&
    Date.now() - lastReceivedAt < CONNECTION_TIMEOUT;

  if (!user) return null;

  return (
    <AppShell
      active="monitoring"
      title="Live Monitoring"
      subtitle="Device readings"
    >
      <div className="bf-page">
        <div className="bf-page-title">
          <div className="bf-page-eyebrow">Connected health</div>
          <h1>Live Monitoring</h1>
          <p>
            Review readings from your connected devices before saving
            a new assessment.
          </p>
        </div>

        <div className="bf-monitor-connection">
          <div className="bf-monitor-status">
            <span className={isDeviceConnected ? '' : 'bf-status-muted'} />
            {isDeviceConnected
              ? 'ESP32 connected'
              : 'Waiting for ESP32'}
          </div>

          <div className="bf-monitor-device">
            <Bluetooth size={15} />
            ESP32 / MAX30102 + BP module
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw
              size={14}
              className={`mr-2 ${loading ? 'animate-spin' : ''}`}
            />
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>

        {connectionError && (
          <div role="status" className="bf-info-note mt-3">
            <Info size={16} />
            <span>{connectionError}</span>
          </div>
        )}

        <div className="bf-monitor-grid">
          <div className="bf-monitor-main bf-panel">
            <div className="bf-panel-head">
              <div>
                <div className="bf-section-label">Live readings</div>
                <h2>Current vitals</h2>
              </div>

              <span
                className={`bf-reading-live ${
                  isDeviceConnected ? '' : 'bf-status-muted'
                }`}
              >
                <i />
                {isDeviceConnected ? 'LIVE' : 'WAITING'}
              </span>
            </div>

            <div className="bf-vital-grid">
              <div className="bf-vital-card">
                <div className="bf-vital-icon blue">
                  <HeartPulse size={21} />
                </div>
                <span>Heart rate</span>
                <strong>
                  {deviceReading?.heartRate ?? '--'} <small>bpm</small>
                </strong>
                <em>MAX30102</em>
              </div>

              <div className="bf-vital-card">
                <div className="bf-vital-icon cyan">
                  <Droplets size={21} />
                </div>
                <span>SpO₂</span>
                <strong>
                  {deviceReading?.spo2 ?? '--'} <small>%</small>
                </strong>
                <em>MAX30102 · monitoring only</em>
              </div>

              <div className="bf-vital-card">
                <div className="bf-vital-icon purple">
                  <Gauge size={21} />
                </div>
                <span>Blood pressure</span>
                <strong>
                  {deviceReading?.systolicBP != null &&
                  deviceReading?.diastolicBP != null
                    ? `${deviceReading.systolicBP}/${deviceReading.diastolicBP}`
                    : '--/--'}{' '}
                  <small>mmHg</small>
                </strong>
                <em>BP module</em>
              </div>

              <div className="bf-vital-card">
                <div className="bf-vital-icon green">
                  <Wifi size={21} />
                </div>
                <span>Connection</span>
                <strong>
                  {isDeviceConnected ? 'Connected' : 'Not connected'}
                </strong>
                <em>ESP32 interface</em>
              </div>
            </div>

            <div className="bf-monitor-chart">
              <div className="bf-section-label">Live signal</div>

              <div className="bf-wave">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <p>
                {isDeviceConnected
                  ? 'Latest device packet received. Review values before saving.'
                  : 'No recent device packet. Connect the ESP32 and check the sensor.'}
              </p>

              {lastReceivedAt !== null && (
                <p>
                  Last received:{' '}
                  {new Date(lastReceivedAt).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>

          <aside className="bf-monitor-side bf-panel">
            <div className="bf-section-label">How it works</div>
            <h3>Keep the reading reliable</h3>

            <div className="bf-tip">
              <span>01</span>
              <div>
                <b>Sit and rest</b>
                <p>
                  Take resting measurements while seated and relaxed.
                </p>
              </div>
            </div>

            <div className="bf-tip">
              <span>02</span>
              <div>
                <b>Keep the sensor steady</b>
                <p>
                  Avoid movement while the MAX30102 is recording.
                </p>
              </div>
            </div>

            <div className="bf-tip">
              <span>03</span>
              <div>
                <b>Review before saving</b>
                <p>
                  Check the values before adding them to your assessment
                  history.
                </p>
              </div>
            </div>

            <div className="bf-info-note">
              <Info size={16} />
              <span>
                SpO₂ is displayed as a live monitoring measurement and is
                not currently used by the trained ML model.
              </span>
            </div>

            <Button
              className="w-full"
              onClick={() =>
                navigate(returnState?.returnTo || '/assessment', {
                  state: {
                    resumeStep: returnState?.resumeStep ?? 3,
                    formData: returnState?.formData,
                  },
                  replace: true,
                })
              }
            >
              Continue to Assessment
            </Button>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
