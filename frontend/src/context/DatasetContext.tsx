import React, { createContext, useContext, useState, useEffect } from 'react';
import { Dataset } from '../types';
import { api } from '../services/api';

interface DatasetContextType {
  datasets: Dataset[];
  selectedDataset: Dataset | null;
  selectedDatasetId: string | null;
  setSelectedDatasetId: (id: string | null) => void;
  refreshDatasets: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

export const DatasetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshDatasets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getDatasets();
      setDatasets(data);

      if (data.length > 0) {
        // If current selection is invalid or null, pick first or first completed
        if (!selectedDatasetId || !data.some((d) => d.id === selectedDatasetId)) {
          const completed = data.find((d) => d.processing_status === 'completed');
          setSelectedDatasetId(completed ? completed.id : data[0].id);
        }
      } else {
        setSelectedDatasetId(null);
      }
    } catch (err: any) {
      console.error('Failed to load datasets:', err);
      setError(err.message || 'Could not load datasets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDatasets();
  }, []);

  const selectedDataset = datasets.find((d) => d.id === selectedDatasetId) || null;

  return (
    <DatasetContext.Provider
      value={{
        datasets,
        selectedDataset,
        selectedDatasetId,
        setSelectedDatasetId,
        refreshDatasets,
        loading,
        error,
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const context = useContext(DatasetContext);
  if (!context) {
    throw new Error('useDataset must be used within a DatasetProvider');
  }
  return context;
};
