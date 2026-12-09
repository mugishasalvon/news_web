import { useEffect, useState } from 'react';
import api from '../services/api';

const useGoogleTranslation = (fields, target) => {
  const fieldsSignature = JSON.stringify(fields);
  const [translated, setTranslated] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setTranslated(null);
    setError('');
  }, [fieldsSignature, target]);

  const translate = async () => {
    if (translated) {
      setTranslated(null);
      setError('');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/translate', {
        target,
        texts: Object.values(fields).map(({ text, format = 'text' }) => ({ text: text || '', format })),
      });
      setTranslated(Object.fromEntries(
        Object.keys(fields).map((key, index) => [key, response.data.data[index]]),
      ));
    } catch (err) {
      setError(err.response?.data?.message || 'Translation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return { translated, loading, error, translate };
};

export default useGoogleTranslation;
