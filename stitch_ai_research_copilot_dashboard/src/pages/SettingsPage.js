import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import api from '../services/api';

const SettingsPage = () => {
  const [formData, setFormData] = useState({
    geminiApiKey: '',
    azureEndpoint: '',
    azureApiKey: '',
    maxResults: '10',
    theme: 'dark',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const settings = await api.getUserSettings();
        if (settings) {
          setFormData({
            geminiApiKey: settings.api_keys?.gemini_api_key || '',
            azureEndpoint: settings.api_keys?.azure_endpoint || '',
            azureApiKey: settings.api_keys?.azure_api_key || '',
            maxResults: settings.preferences?.max_results?.toString() || '10',
            theme: settings.preferences?.theme || 'dark',
          });
        }
      } catch (err) {
        console.error('Error loading settings:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      const settings = {
        api_keys: {
          gemini_api_key: formData.geminiApiKey,
          azure_endpoint: formData.azureEndpoint,
          azure_api_key: formData.azureApiKey,
        },
        preferences: {
          max_results: parseInt(formData.maxResults),
          theme: formData.theme,
        }
      };
      
      await api.updateSettings(settings);
      setStatus({ type: 'success', message: 'Settings saved successfully!' });
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
      setStatus({ type: 'error', message: 'Failed to save settings' });
      setTimeout(() => setStatus(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setSaving(true);
      const result = await api.testConnection({
        api_key: formData.geminiApiKey,
        endpoint: formData.azureEndpoint,
      });
      
      if (result.gemini_status === 'connected' && result.cosmos_status === 'connected') {
        setStatus({ type: 'success', message: 'All connections successful!' });
      } else {
        setStatus({ type: 'warning', message: `Gemini: ${result.gemini_status}, CosmosDB: ${result.cosmos_status}` });
      }
      setTimeout(() => setStatus(null), 5000);
    } catch (err) {
      setStatus({ type: 'error', message: 'Connection test failed' });
      setTimeout(() => setStatus(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center py-5 sm:px-6 lg:px-8">
          <div className="layout-content-container flex flex-col w-full max-w-4xl flex-1">
            <Header />
            
            <main className="flex flex-col flex-1 p-4 md:p-6">
              {/* Page Heading */}
              <div className="flex flex-wrap justify-between gap-3 mb-6">
                <div className="flex min-w-72 flex-col gap-2">
                  <p className="text-text-light dark:text-text-dark text-3xl font-black leading-tight tracking-[-0.033em]">
                    Settings
                  </p>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal leading-normal">
                    Manage your application settings and configurations.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSave} className="space-y-8">
                {/* API Configuration Card */}
                <div className="rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark shadow-sm">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold leading-none tracking-tight text-text-light dark:text-text-dark">
                      API Configuration
                    </h3>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                      Configure your API keys for third-party services.
                    </p>
                  </div>
                  <div className="p-6 pt-0 space-y-6">
                    {/* Gemini API Key */}
                    <label className="flex flex-col w-full">
                      <p className="text-sm font-medium leading-normal pb-2 text-text-light dark:text-text-dark">
                        Gemini API Key
                      </p>
                      <input
                        type="password"
                        name="geminiApiKey"
                        value={formData.geminiApiKey}
                        onChange={handleChange}
                        placeholder="Enter your Gemini API key"
                        className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-light dark:text-text-dark focus:outline-0 focus:ring-2 focus:ring-primary border border-border-light dark:border-border-dark bg-input-light dark:bg-input-dark focus:border-primary px-4 h-12 placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark text-base font-normal leading-normal"
                      />
                    </label>

                    {/* Azure Endpoint */}
                    <label className="flex flex-col w-full">
                      <p className="text-sm font-medium leading-normal pb-2 text-text-light dark:text-text-dark">
                        Azure CosmosDB Endpoint
                      </p>
                      <input
                        type="url"
                        name="azureEndpoint"
                        value={formData.azureEndpoint}
                        onChange={handleChange}
                        placeholder="https://your-cosmos-db.documents.azure.com"
                        className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-light dark:text-text-dark focus:outline-0 focus:ring-2 focus:ring-primary border border-border-light dark:border-border-dark bg-input-light dark:bg-input-dark focus:border-primary px-4 h-12 placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark text-base font-normal leading-normal"
                      />
                    </label>

                    {/* Azure API Key */}
                    <label className="flex flex-col w-full">
                      <p className="text-sm font-medium leading-normal pb-2 text-text-light dark:text-text-dark">
                        Azure CosmosDB API Key
                      </p>
                      <input
                        type="password"
                        name="azureApiKey"
                        value={formData.azureApiKey}
                        onChange={handleChange}
                        placeholder="Enter your Azure API key"
                        className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-light dark:text-text-dark focus:outline-0 focus:ring-2 focus:ring-primary border border-border-light dark:border-border-dark bg-input-light dark:bg-input-dark focus:border-primary px-4 h-12 placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark text-base font-normal leading-normal"
                      />
                    </label>
                  </div>
                </div>

                {/* Search Preferences Card */}
                <div className="rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark shadow-sm">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold leading-none tracking-tight text-text-light dark:text-text-dark">
                      Search Preferences
                    </h3>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                      Customize how research papers are searched and displayed.
                    </p>
                  </div>
                  <div className="p-6 pt-0 space-y-6">
                    {/* Max Results */}
                    <label className="flex flex-col w-full">
                      <p className="text-sm font-medium leading-normal pb-2 text-text-light dark:text-text-dark">
                        Maximum Results per Search
                      </p>
                      <select
                        name="maxResults"
                        value={formData.maxResults}
                        onChange={handleChange}
                        className="form-select w-full rounded-lg border border-border-light dark:border-border-dark bg-input-light dark:bg-input-dark text-text-light dark:text-text-dark focus:border-primary focus:ring-primary h-12 px-4"
                      >
                        <option value="5">5 results</option>
                        <option value="10">10 results</option>
                        <option value="20">20 results</option>
                        <option value="50">50 results</option>
                      </select>
                    </label>
                  </div>
                </div>

                {/* Appearance Card */}
                <div className="rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark shadow-sm">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold leading-none tracking-tight text-text-light dark:text-text-dark">
                      Appearance
                    </h3>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                      Customize the look and feel of the application.
                    </p>
                  </div>
                  <div className="p-6 pt-0 space-y-6">
                    {/* Theme */}
                    <label className="flex flex-col w-full">
                      <p className="text-sm font-medium leading-normal pb-2 text-text-light dark:text-text-dark">
                        Theme
                      </p>
                      <select
                        name="theme"
                        value={formData.theme}
                        onChange={handleChange}
                        className="form-select w-full rounded-lg border border-border-light dark:border-border-dark bg-input-light dark:bg-input-dark text-text-light dark:text-text-dark focus:border-primary focus:ring-primary h-12 px-4"
                      >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="auto">Auto (System)</option>
                      </select>
                    </label>
                  </div>
                </div>

                {/* Status Message */}
                {status && (
                  <div className={`rounded-lg p-4 ${
                    status.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' :
                    status.type === 'error' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' :
                    'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {status.message}
                  </div>
                )}

                {/* Save Button */}
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={saving || loading}
                    className="flex items-center justify-center rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark px-6 py-2 h-10 text-base font-medium text-text-light dark:text-text-dark transition-colors hover:bg-gray-100 dark:hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-lg mr-2">network_check</span>
                    Test Connection
                  </button>
                  <button
                    type="submit"
                    disabled={saving || loading}
                    className="flex items-center justify-center rounded-lg bg-primary px-6 py-2 h-10 text-base font-bold text-white transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-lg mr-2">save</span>
                    {saving ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
