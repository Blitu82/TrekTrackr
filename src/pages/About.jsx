import { NavLink } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Card,
  Divider,
  Flex,
  Heading,
  HStack,
  Link,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { ArrowBackIcon, ExternalLinkIcon } from '@chakra-ui/icons';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { SiChakraui, SiMapbox } from 'react-icons/si';

// Photos live in public/team/. If a file is missing, Chakra's Avatar shows the initials instead.
const TEAM = [
  {
    name: 'Estanislau Mendes',
    role: 'Web Developer',
    photo: '/team/estanislau.jpg',
    linkedin: 'https://www.linkedin.com/in/estanislau-mendes',
    github: 'https://github.com/estanislaumendes',
  },
  {
    name: 'Pablo Garcia',
    role: 'Web Developer',
    photo: '/team/pablo.jpg',
    linkedin: 'https://www.linkedin.com/in/garpablo/',
    github: 'https://github.com/Blitu82',
  },
];

const RESOURCES = [
  {
    title: 'APIs',
    links: [{ label: 'Mapbox', href: 'https://docs.mapbox.com/', icon: SiMapbox }],
  },
  {
    title: 'External Library',
    links: [{ label: 'Chakra UI', href: 'https://chakra-ui.com/', icon: SiChakraui }],
  },
  {
    title: 'GitHub',
    links: [
      { label: 'Frontend', href: 'https://github.com/Blitu82/TrekTrackr', icon: FaGithub },
      {
        label: 'Backend (optional)',
        href: 'https://github.com/Blitu82/json-server-backend',
        icon: FaGithub,
      },
    ],
  },
];

// `showBack` adds a "Back to map" button. It is used on the /about page, whereas the same
// content inside the navbar's About dialog already has its own close button.
function About({ showBack = false }) {
  const bgColor = useColorModeValue('gray.100', 'whiteAlpha.50');
  const dividerColor = useColorModeValue('black.100', 'white');

  return (
    <Box m={showBack ? 3 : 0}>
      {showBack && (
        <Button as={NavLink} to="/" leftIcon={<ArrowBackIcon />} mb={3} size="sm">
          Back to map
        </Button>
      )}
      <Stack bg={bgColor} borderWidth="1px" borderRadius="lg" p="20px" spacing={6}>
        <Stack>
          <Text as="b" fontSize="3xl">
            TrekTrackr
          </Text>
          <Divider borderWidth="2px" borderColor={dividerColor} />
          <Text fontSize="xl" pt="10px">
            Location planner app that allows users to manage itineraries when visiting new
            cities. Built as a student project at Ironhack.
          </Text>
        </Stack>

        <Flex gap="4" flexWrap="wrap" justify="center">
          {TEAM.map(member => (
            <Card key={member.name} flex="1 1 280px" maxW="420px" p="10px">
              <Flex gap="4" alignItems="center">
                <Avatar size="xl" name={member.name} src={member.photo} />
                <Box flex="1">
                  <Heading size="md">{member.name}</Heading>
                  <Text>{member.role}</Text>
                </Box>
                <HStack spacing="3">
                  <Link href={member.linkedin} isExternal aria-label={`${member.name} on LinkedIn`}>
                    <FaLinkedin size="32px" />
                  </Link>
                  <Link href={member.github} isExternal aria-label={`${member.name} on GitHub`}>
                    <FaGithub size="32px" />
                  </Link>
                </HStack>
              </Flex>
            </Card>
          ))}
        </Flex>

        <Flex
          flexDirection={{ base: 'column', md: 'row' }}
          justifyContent="space-evenly"
          gap="4"
        >
          {RESOURCES.map(resource => (
            <Stack key={resource.title}>
              <Text as="b" fontSize="xl" textAlign="center">
                {resource.title}
              </Text>
              <Divider borderWidth="1.5px" />
              {resource.links.map(({ label, href, icon: Icon }) => (
                <HStack key={label} spacing={2} justify="center">
                  <Icon size="24px" />
                  <Link href={href} isExternal>
                    {label} <ExternalLinkIcon mx="2px" />
                  </Link>
                </HStack>
              ))}
            </Stack>
          ))}
        </Flex>
      </Stack>
    </Box>
  );
}

export default About;
