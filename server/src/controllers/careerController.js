import * as careerService from '../services/careerService.js';

export async function listRoles(_request, response, next) {
  try {
    response.json({ roles: await careerService.getRoles() });
  } catch (error) {
    next(error);
  }
}

export async function roleDetails(request, response, next) {
  try {
    const role = await careerService.getRoleDetails(request.params.roleId);
    if (!role) return response.status(404).json({ message: 'Role not found.' });
    response.json({ role });
  } catch (error) {
    next(error);
  }
}

export async function recommendations(request, response, next) {
  try {
    response.json({ recommendations: await careerService.getRecommendations(request.params.personId) });
  } catch (error) {
    next(error);
  }
}
