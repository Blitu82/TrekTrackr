import {
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
} from '@chakra-ui/react';
import About from '../pages/About';

// "About" shown as a dialog over the map: close it with the X button, the Esc key,
// or by clicking outside of it. Long content scrolls inside the dialog.
function AboutModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="4xl" scrollBehavior="inside" isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>About</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <About />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default AboutModal;
