import { NavLink } from 'react-router-dom';
import imgUrl from '../assets/logo_example.png';
import AboutModal from './AboutModal';
import {
  Flex,
  HStack,
  Heading,
  Switch,
  Image,
  Stack,
  Button,
  useColorMode,
  useDisclosure,
} from '@chakra-ui/react';

function Navbar() {
  const { colorMode, toggleColorMode } = useColorMode();
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <Flex
      direction="row"
      as="nav"
      align="center"
      justify="space-between"
      bg="#222"
      p={[0, 3, 15]}
    >
      <HStack direction="row" p="10px">
        <NavLink to="/">
          <Image
            boxSize={['25px', '30px', '40px']}
            src={imgUrl}
            alt="logo"
          ></Image>
        </NavLink>
        <NavLink to="/">
          <Heading as="h1" color="white">
            TrekTrackr
          </Heading>
        </NavLink>
      </HStack>

      <Stack direction="row" align="center" spacing="20px">
        <Button onClick={onOpen} colorScheme="yellow" size={['sm', 'md', 'lg']}>
          About
        </Button>
        <Switch
          aria-label="Toggle dark mode"
          isChecked={colorMode === 'dark'}
          onChange={toggleColorMode}
          colorScheme="yellow"
          size={['sm', 'md', 'lg']}
        ></Switch>
      </Stack>
      <AboutModal isOpen={isOpen} onClose={onClose} />
    </Flex>
  );
}

export default Navbar;
