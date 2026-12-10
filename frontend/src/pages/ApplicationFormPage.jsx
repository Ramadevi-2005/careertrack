import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import ApplicationForm from '../components/ApplicationForm.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { getApplication, createApplication, updateApplication } from '../services/api.js';

// Used for both /applications/new and /applications/:id/edit
export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    getApplication(id)
      .then(setInitialValues)
      .catch((err) => setError(err.status === 404 ? 'This application no longer exists.' : err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateApplication(id, values);
        toast.success('Application updated');
        navigate(`/applications/${id}`);
      } else {
        const created = await createApplication(values);
        toast.success('Application added');
        navigate(`/applications/${created._id}`);
      }
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  if (loading) return <p className="muted">Loading application...</p>;
  if (error) return <ErrorMessage message={error} />;

  return (
    <ApplicationForm
      initialValues={initialValues}
      onSubmit={handleSubmit}
      submitting={submitting}
      submitLabel={isEdit ? 'Save changes' : 'Add application'}
    />
  );
}
