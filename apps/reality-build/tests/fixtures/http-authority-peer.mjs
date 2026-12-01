import {HttpAuthorityClient} from '@taowind/reality-network-runtime';

const peer = new HttpAuthorityClient({baseUrl: process.argv[2]});

process.on('message', async ({operation, command}) => {
  try {
    let result;
    switch (operation) {
      case 'join': {
        const joined = await peer.join({slotId: 'slot:red', subjectId: 'subject:red'});
        result = {playerId: joined.player.playerId, stateRoot: joined.snapshot.stateRoot};
        break;
      }
      case 'submit':
        result = await peer.submitInput(command);
        break;
      case 'follow': {
        const {packet} = await peer.snapshot();
        const [confirmation] = await peer.retryPendingInputs();
        const {bodyId} = peer.player;
        const interpolator = peer.prediction.interpolator;
        result = {
          tick: packet.tick, stateRoot: packet.stateRoot, confirmedSequence: confirmation?.ack?.inputSequence,
          metrics: peer.metrics(), interpolatedBody: interpolator.sample(bodyId, packet.tick + interpolator.interpolationDelay)?.position,
          authorityBody: packet.rsrSnapshot.bodies.find(body => body.id === bodyId)?.position
        };
        break;
      }
      default:
        throw new Error(`Unsupported peer fixture operation ${operation}`);
    }
    process.send({result});
  } catch (error) {
    process.send({error: error.message});
  }
});
