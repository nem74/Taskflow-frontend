import { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import api from '../api/axios';
import {
  Container,
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  Grid,
  Card,
  IconButton,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const COLUMNS = [
  { key: 'todo', label: 'To Do', color: '#64748b' },
  { key: 'in-progress', label: 'In Progress', color: '#f59e0b' },
  { key: 'done', label: 'Done', color: '#10b981' },
];
const STATUS_ORDER = COLUMNS.map((c) => c.key);

function ProjectDetail() {
  const { id } = useParams();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks', { params: { project: id } });
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', { title, dueDate, project: id, status: 'todo' });
      setTitle('');
      setDueDate('');
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      console.error(err);
      setError('Failed to update task');
    }
  };

  const moveTask = (task, direction) => {
    const currentIndex = STATUS_ORDER.indexOf(task.status);
    const newIndex = currentIndex + direction;
    if (newIndex < 0 || newIndex >= STATUS_ORDER.length) return;
    handleStatusChange(task._id, STATUS_ORDER[newIndex]);
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      console.error(err);
      setError('Failed to delete task');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Link component={RouterLink} to="/" underline="hover">
          &larr; Back to Dashboard
        </Link>
        <Typography variant="h5" fontWeight={700} sx={{ mt: 1, mb: 3 }}>
          Project Board
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Paper elevation={0} sx={{ p: 3, mb: 4, border: '1px solid #eee', borderRadius: 3 }}>
          <Box component="form" onSubmit={handleCreate} sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              label="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              sx={{ flex: 2, minWidth: 200 }}
            />
            <TextField
              label="Due date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1, minWidth: 160 }}
            />
            <Button type="submit" variant="contained" startIcon={<AddIcon />}>
              Add
            </Button>
          </Box>
        </Paper>

        {loading ? (
          <Typography color="text.secondary">Loading...</Typography>
        ) : (
          <Grid container spacing={2}>
            {COLUMNS.map((column) => {
              const columnTasks = tasks.filter((t) => t.status === column.key);
              return (
              <Grid size={{ xs: 12, sm: 4 }} key={column.key}>
                  <Paper
                    elevation={0}
                    sx={{ bgcolor: '#f8fafc', borderRadius: 3, p: 2, minHeight: 400 }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          bgcolor: column.color,
                          mr: 1,
                        }}
                      />
                      <Typography variant="subtitle1" fontWeight={700}>
                        {column.label}
                      </Typography>
                      <Chip
                        label={columnTasks.length}
                        size="small"
                        sx={{ ml: 1, bgcolor: 'white' }}
                      />
                    </Box>

                    {columnTasks.map((task) => (
                      <Card
                        key={task._id}
                        elevation={0}
                        sx={{
                          p: 1.5,
                          mb: 1.5,
                          borderRadius: 2,
                          borderLeft: `4px solid ${column.color}`,
                        }}
                      >
                        <Typography variant="body2" fontWeight={600}>
                          {task.title}
                        </Typography>
                        {task.dueDate && (
                          <Chip
                            label={new Date(task.dueDate).toLocaleDateString()}
                            size="small"
                            variant="outlined"
                            sx={{ mt: 1 }}
                          />
                        )}
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                          <IconButton
                            size="small"
                            disabled={STATUS_ORDER.indexOf(task.status) === 0}
                            onClick={() => moveTask(task, -1)}
                          >
                            <ChevronLeftIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            disabled={STATUS_ORDER.indexOf(task.status) === STATUS_ORDER.length - 1}
                            onClick={() => moveTask(task, 1)}
                          >
                            <ChevronRightIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDelete(task._id)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Card>
                    ))}
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>
    </Box>
  );
}

export default ProjectDetail;