import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import userService from '../services/userService';
import {
  ArrowBack as ArrowBackIcon,
  Email as EmailIcon,
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  ExpandMore as ExpandMoreIcon,
  Send as SendIcon
} from '@mui/icons-material';

const ContactUs = () => {
  const navigate = useNavigate();
  
  // Check if user is logged in, redirect to dashboard if yes
  useEffect(() => {
    if (userService.isAuthenticated()) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [navigate]);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulate form submission
      console.log('Form submitted:', formData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSubmitMessage('Thank you for your message! We\'ll get back to you soon.');
      setFormData({
        name: '',
        email: '',
        subject: 'General Inquiry',
        message: ''
      });
    } catch (error) {
      setSubmitMessage('Sorry, there was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const teamMembers = [
    {
      name: "Himangi Thakur",
      role: " Frontend Developer",
      linkedin: "#",
      github: "#"
    },
    {
      name: "Arpreet Khare",
      role: "Backend Developer (Spring Boot)",
      linkedin: "#",
      github: "#"
    },
    {
      name: "Ashutosh Singh",
      role: "Backend Developer ",
      linkedin: "#",
      github: "#"
    }
    
  ];

  const faqs = [
    {
      question: "What technologies were used to build AgileFlow?",
      answer: "We built AgileFlow using a modern tech stack including React for the frontend, with Spring Boot (Java) and .NET (C#) for our dual backends. You can see the full list on our About Us page."
    },
    {
      question: "Is this project open source?",
      answer: "Yes! We believe in the power of open source. You can view the complete source code and contribute on our GitHub Repository."
    },
    {
      question: "How do I report a bug?",
      answer: "The best way to report a bug is to use the contact form on this page and select 'Bug Report' as the subject. Please be as detailed as possible in your message."
    },
    {
      question: "Can I contribute to the project?",
      answer: "Absolutely! We welcome contributions from the community. Check out our GitHub repository for contribution guidelines and open issues."
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
      <Container maxWidth="lg">
        {/* Back Button */}
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/home')}
          sx={{ mb: 3, color: 'primary.main' }}
        >
          Back to Home
        </Button>

        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h2" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 2 }}>
            Get in Touch
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', maxWidth: 800, mx: 'auto', lineHeight: 1.6 }}>
            We'd love to hear from you! Whether you have a question, feedback on AgileFlow, 
            a bug to report, or a collaboration opportunity, our team is ready to connect.
          </Typography>
        </Box>

        <Grid container spacing={6}>
          {/* Contact Form */}
          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 4, borderRadius: 3 }}>
              <Typography variant="h4" sx={{ color: 'primary.main', mb: 3, fontWeight: 'bold' }}>
                Send Us a Message
              </Typography>

              {submitMessage && (
                <Alert 
                  severity={submitMessage.includes('error') ? 'error' : 'success'} 
                  sx={{ mb: 3 }}
                >
                  {submitMessage}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      variant="outlined"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email"
                      variant="outlined"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Subject</InputLabel>
                      <Select
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        label="Subject"
                      >
                        <MenuItem value="General Inquiry">General Inquiry</MenuItem>
                        <MenuItem value="Feedback & Suggestions">Feedback & Suggestions</MenuItem>
                        <MenuItem value="Bug Report">Bug Report</MenuItem>
                        <MenuItem value="Job Opportunity">Job Opportunity</MenuItem>
                        <MenuItem value="Collaboration">Collaboration</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      required
                      multiline
                      rows={6}
                      label="Message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Tell us about your inquiry, feedback, or any details you'd like to share..."
                      variant="outlined"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={isSubmitting}
                      startIcon={isSubmitting ? <CircularProgress size={20} /> : <SendIcon />}
                      sx={{ 
                        py: 1.5, 
                        px: 4,
                        textTransform: 'none',
                        fontSize: '1.1rem'
                      }}
                    >
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>

          {/* Contact Information */}
          <Grid item xs={12} md={5}>
            {/* Direct Email */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ color: 'primary.main', mr: 2, fontSize: 28 }} />
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Direct Email
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.6 }}>
                  Prefer to send us an email directly? You can reach our team at{' '}
                  <Button 
                    href="mailto:contact.agileflow@email.com" 
                    sx={{ 
                      color: 'primary.main', 
                      textDecoration: 'underline',
                      p: 0,
                      minWidth: 'auto',
                      textTransform: 'none'
                    }}
                  >
                    contact.agileflow@email.com
                  </Button>
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  We typically respond to all inquiries within 24-48 hours during business days.
                </Typography>
              </CardContent>
            </Card>

            {/* Team Contact */}
            <Card sx={{ mb: 4 }}>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 2 }}>
                  Connect with the Developers
                </Typography>
                <Typography variant="body1" sx={{ mb: 3, lineHeight: 1.6 }}>
                  Want to connect with our development team directly? Feel free to reach out to any of our team members on LinkedIn:
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {teamMembers.map((member, index) => (
                    <Box key={index} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                        {member.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                        {member.role}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          size="small"
                          startIcon={<LinkedInIcon />}
                          href={member.linkedin}
                          sx={{ fontSize: '0.75rem', textTransform: 'none' }}
                        >
                          LinkedIn
                        </Button>
                        <Button
                          size="small"
                          startIcon={<GitHubIcon />}
                          href={member.github}
                          sx={{ fontSize: '0.75rem', textTransform: 'none' }}
                        >
                          GitHub
                        </Button>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* FAQ Section */}
        <Box sx={{ mt: 8 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 4, textAlign: 'center' }}>
            Quick Answers
          </Typography>
          
          <Grid container spacing={2}>
            {faqs.map((faq, index) => (
              <Grid item xs={12} key={index}>
                <Accordion>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ '& .MuiAccordionSummary-content': { py: 1 } }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {faq.question}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                      {faq.answer}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Footer Note */}
        <Box sx={{ textAlign: 'center', mt: 6, pt: 4, borderTop: 1, borderColor: 'grey.300' }}>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 1 }}>
            We're always excited to discuss technology, share insights about our development process, 
            or explore potential collaborations.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Built with ❤️ by the AgileFlow Team | CDAC Kharghar
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default ContactUs;
