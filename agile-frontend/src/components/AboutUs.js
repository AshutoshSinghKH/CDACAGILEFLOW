import React, { useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Button,
  Avatar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import userService from '../services/userService';
import {
  LinkedIn as LinkedInIcon,
  GitHub as GitHubIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';

const AboutUs = () => {
  const navigate = useNavigate();

  // Check if user is logged in, redirect to dashboard if yes
  useEffect(() => {
    if (userService.isAuthenticated()) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [navigate]);

  const teamMembers = [
    {
      name: "Himangi Thakur",
      role: "Lead Frontend Developer (React)",
      description: "Passionate about creating intuitive user experiences and modern web technologies. Loved architecting the flexible frontend that seamlessly works with multiple backends.",
      linkedin: "#",
      github: "#"
    },
    {
      name: "Arpreet Khare",
      role: "Backend Developer (Spring Boot)",
      description: "Java enthusiast with a knack for building scalable server-side applications. Thrived on implementing robust APIs and ensuring seamless database interactions.",
      linkedin: "#",
      github: "#"
    },
    {
      name: "Ashutosh Singh",
      role: "Backend Developer ",
      description: "Spring developer passionate about Microsoft technologies and clean architecture patterns. Enjoyed building the .NET API and implementing real-time features.",
      linkedin: "#",
      github: "#"
    },
    {
      name: "Pratik Wable",
      role: "Full-Stack Developer & Project Coordinator",
      description: "Versatile developer who bridges frontend and backend development while keeping the team organized. Passionate about agile methodologies and creating seamless user experiences.",
      linkedin: "#",
      github: "#"
    }
  ];

  const techStack = [
    {
      category: "Frontend",
      technologies: ["React", "Material-UI", "Axios", "React Router"]
    },
    {
      category: "Backend",
      technologies: ["Spring Boot (Java)", ".NET (C#)"]
    },
    {
      category: "Database",
      technologies: ["MySQL", "PostgreSQL"]
    },
    {
      category: "Real-Time Communication",
      technologies: ["WebSockets"]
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
            About AgileFlow
          </Typography>
          <Typography variant="h5" sx={{ color: 'text.secondary' }}>
            Empowering teams with intuitive project management
          </Typography>
        </Box>

        {/* Mission & Vision */}
        <Paper 
          sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            p: 4,
            borderRadius: 3,
            textAlign: 'center',
            mb: 6
          }}
        >
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 3 }}>
            Our Mission & Vision
          </Typography>
          <Typography variant="h6" sx={{ mb: 2, lineHeight: 1.6 }}>
            To democratize powerful project management by creating tools that are simple, accessible, and perfectly tailored for students and small teams who deserve enterprise-level functionality without the complexity.
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, lineHeight: 1.6 }}>
            Born from our passion for clean code and effective collaboration, AgileFlow represents our commitment to bridging the gap between powerful project management capabilities and user-friendly design.
          </Typography>
        </Paper>

        {/* Project Journey */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 3 }}>
            The Project Journey
          </Typography>
          <Paper sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h5" sx={{ color: 'primary.main', mb: 2 }}>
                The Spark
              </Typography>
              <Typography variant="body1" sx={{ lineHeight: 1.7, mb: 3 }}>
                AgileFlow was born from our own frustrations and experiences managing academic projects. As engineering students, we found ourselves constantly switching between complex, expensive tools that were either too overwhelming for our needs or too simplistic to handle our growing ambitions.
              </Typography>
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography variant="h5" sx={{ color: 'primary.main', mb: 2 }}>
                The Challenge
              </Typography>
              <Typography variant="body1" sx={{ lineHeight: 1.7, mb: 3 }}>
                What started as a simple project management tool quickly evolved into our most ambitious technical challenge yet. We set ourselves the goal of engineering a single, seamless React frontend that could work flawlessly with multiple backend technologies.
              </Typography>
            </Box>

            <Box>
              <Typography variant="h5" sx={{ color: 'primary.main', mb: 2 }}>
                The Outcome
              </Typography>
              <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                Today, we stand proud of AgileFlow – a testament to what passionate students can achieve when they combine ambition with dedication. Our application showcases modern full-stack architecture while maintaining user-friendly design principles.
              </Typography>
            </Box>
          </Paper>
        </Box>

        {/* Team Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 2 }}>
            Meet the Team
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', textAlign: 'center', mb: 4 }}>
            Four passionate engineering students from CDAC Kharghar, united by our love for technology and innovation.
          </Typography>

          <Grid container spacing={4}>
            {teamMembers.map((member, index) => (
              <Grid item xs={12} md={6} lg={3} key={index}>
                <Card 
                  sx={{ 
                    height: '100%', 
                    textAlign: 'center',
                    transition: 'transform 0.3s ease',
                    '&:hover': { transform: 'translateY(-5px)' }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Avatar 
                      sx={{ 
                        width: 120, 
                        height: 120, 
                        mx: 'auto', 
                        mb: 2, 
                        bgcolor: 'grey.300',
                        fontSize: '0.875rem'
                      }}
                    >
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Typography variant="h6" sx={{ color: 'primary.main', mb: 1 }}>
                      {member.name}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, fontWeight: 500 }}>
                      {member.role}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2, lineHeight: 1.5 }}>
                      {member.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                      <Button
                        size="small"
                        startIcon={<LinkedInIcon />}
                        href={member.linkedin}
                        sx={{ fontSize: '0.75rem' }}
                      >
                        LinkedIn
                      </Button>
                      <Button
                        size="small"
                        startIcon={<GitHubIcon />}
                        href={member.github}
                        sx={{ fontSize: '0.75rem' }}
                      >
                        GitHub
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Tech Stack */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 2 }}>
            Our Tech Stack
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', mb: 4 }}>
            Here's a showcase of the powerful technologies and tools we used to build AgileFlow.
          </Typography>

          <Grid container spacing={3}>
            {techStack.map((category, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper 
                  sx={{ 
                    p: 3, 
                    borderLeft: 4, 
                    borderLeftColor: 'primary.main',
                    bgcolor: 'grey.50'
                  }}
                >
                  <Typography variant="h6" sx={{ color: 'primary.dark', mb: 2, fontWeight: 600 }}>
                    {category.category}
                  </Typography>
                  <Box component="ul" sx={{ m: 0, pl: 2 }}>
                    {category.technologies.map((tech, techIndex) => (
                      <Typography component="li" variant="body2" key={techIndex} sx={{ mb: 0.5 }}>
                        {tech}
                      </Typography>
                    ))}
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Acknowledgements */}
        <Paper 
          sx={{ 
            p: 4, 
            borderRadius: 3, 
            bgcolor: '#fef7cd', 
            borderLeft: 6, 
            borderLeftColor: '#f59e0b',
            mb: 4
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 3 }}>
            Acknowledgements
          </Typography>
          <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.7 }}>
            We extend our heartfelt gratitude to our project mentors, whose guidance, expertise, and unwavering support made this ambitious project possible. Their insights into software architecture and project management principles were invaluable in shaping AgileFlow into what it is today.
          </Typography>
          <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
            We are also deeply grateful to <strong>CDAC Kharghar</strong> for providing us with the educational foundation, resources, and collaborative environment that enabled us to pursue this challenging and rewarding project.
          </Typography>
        </Paper>

        {/* Footer */}
        <Box sx={{ textAlign: 'center', pt: 3, borderTop: 1, borderColor: 'grey.300' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Built with ❤️ by the AgileFlow Team | CDAC Kharghar
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default AboutUs;
